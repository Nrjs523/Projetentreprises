from rest_framework import status, serializers
from rest_framework.decorators import (
    api_view,
    parser_classes,
    permission_classes,
)
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from django.contrib.auth import get_user_model

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    ProfessionalRegisterSerializer,
    ClientRegisterSerializer,
    PendingCompanySerializer,
)
from .models import Company
from .phone import normalize_tn_phone
from .otp_service import (
    send_email_otp,
    verify_email_otp,
    consume_verified_email,
)


User = get_user_model()


# ==========================================
# US1 - ENVOYER OTP POUR INSCRIPTION
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def send_register_otp(request):

    email = str(request.data.get("email", "")).strip().lower()

    try:
        email = serializers.EmailField().run_validation(email)
    except serializers.ValidationError:
        return Response(
            {"message": "Adresse email invalide."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"message": "Cette adresse email est déjà utilisée."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Le téléphone est contrôlé dès maintenant pour éviter
    # à l'utilisateur de saisir son OTP avant de voir l'erreur.
    phone = request.data.get("phone")

    if phone not in (None, ""):
        try:
            phone = normalize_tn_phone(phone)
        except ValueError as error:
            return Response(
                {"message": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(phone=phone).exists():
            return Response(
                {"message": "Ce numéro de téléphone est déjà utilisé."},
                status=status.HTTP_400_BAD_REQUEST
            )

    try:
        success, message = send_email_otp(email, "register")
    except Exception:
        return Response(
            {"message": "Impossible d'envoyer le code. Vérifiez le service email."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    if not success:
        return Response(
            {"message": message},
            status=status.HTTP_429_TOO_MANY_REQUESTS
        )

    return Response(
        {"message": message},
        status=status.HTTP_200_OK
    )


# ==========================================
# US1 - VERIFIER OTP POUR INSCRIPTION
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def verify_register_otp(request):

    email = str(request.data.get("email", "")).strip().lower()
    otp = str(request.data.get("otp", "")).strip()

    if not email or not otp:
        return Response(
            {"message": "Email et code OTP obligatoires."},
            status=status.HTTP_400_BAD_REQUEST
        )

    success, message = verify_email_otp(email, otp, "register")

    if not success:
        return Response(
            {"message": message},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response(
        {"message": "Email vérifié. Vous pouvez terminer votre inscription."},
        status=status.HTTP_200_OK
    )


# ==========================================
# US1 - INSCRIPTION PROFESSIONNEL
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser])
def register_professional(request):

    serializer = ProfessionalRegisterSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    email = serializer.validated_data["email"].strip().lower()

    # Vérifier que cet email a bien été confirmé par OTP
    if not consume_verified_email(email, "register"):
        return Response(
            {
                "message": (
                    "Veuillez vérifier votre adresse email avec le code OTP "
                    "avant de créer votre compte."
                )
            },
            status=status.HTTP_403_FORBIDDEN
        )

    user = serializer.save()

    return Response(
        {
            "message": "Compte professionnel créé avec succès.",
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "phone": user.phone,
                "role": user.role,
            },
            "company_status": "pending",
        },
        status=status.HTTP_201_CREATED
    )


# ==========================================
# INSCRIPTION CLIENT
# (l'email est d'abord vérifié avec register/send-otp
#  puis register/verify-otp, comme pour les professionnels)
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def register_client(request):

    serializer = ClientRegisterSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    email = serializer.validated_data["email"].strip().lower()

    # Vérifier que cet email a bien été confirmé par OTP
    if not consume_verified_email(email, "register"):
        return Response(
            {
                "message": (
                    "Veuillez vérifier votre adresse email avec le code OTP "
                    "avant de créer votre compte."
                )
            },
            status=status.HTTP_403_FORBIDDEN
        )

    user = serializer.save()

    return Response(
        {
            "message": "Compte client créé avec succès.",
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "phone": user.phone,
                "role": user.role,
            },
        },
        status=status.HTTP_201_CREATED
    )


# ==========================================
# CONNEXION CLIENT (email + mot de passe)
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def login_client(request):

    email = str(request.data.get("email", "")).strip().lower()
    password = request.data.get("password", "")

    if not email or not password:
        return Response(
            {"message": "Veuillez saisir votre email et votre mot de passe."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.filter(email__iexact=email).first()

    if user is None or not user.check_password(password):
        return Response(
            {"message": "Email ou mot de passe incorrect."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    if (
        user.role != User.Role.CLIENT
        or user.is_staff
        or user.is_superuser
    ):
        return Response(
            {"message": "Ce compte n'est pas un compte client."},
            status=status.HTTP_403_FORBIDDEN
        )

    if not user.is_active:
        return Response(
            {"message": "Votre compte est désactivé."},
            status=status.HTTP_403_FORBIDDEN
        )

    refresh = RefreshToken.for_user(user)

    return Response(
        {
            "message": "Connexion réussie.",
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "phone": user.phone,
                "role": user.role,
            }
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# US2 - LOGIN : VERIFIER EMAIL ET PASSWORD
# PUIS ENVOYER OTP
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def login_professional(request):

    email = str(request.data.get("email", "")).strip().lower()
    password = request.data.get("password", "")

    if not email or not password:
        return Response(
            {"message": "Veuillez saisir votre email et votre mot de passe."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.filter(email__iexact=email).first()

    if user is None or not user.check_password(password):
        return Response(
            {"message": "Email ou mot de passe incorrect."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    if user.role != User.Role.PROFESSIONAL:
        return Response(
            {"message": "Ce compte n'est pas un compte professionnel."},
            status=status.HTTP_403_FORBIDDEN
        )

    if not user.is_active:
        return Response(
            {"message": "Votre compte est désactivé."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        company = user.company
    except Company.DoesNotExist:
        return Response(
            {"message": "Aucune entreprise associée à ce compte."},
            status=status.HTTP_403_FORBIDDEN
        )

    if company.status == Company.Status.PENDING:
        return Response(
            {
                "message": (
                    "Votre compte est en attente de validation "
                    "par l'administrateur."
                )
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if company.status == Company.Status.REJECTED:
        return Response(
            {
                "message": (
                    "Votre demande d'inscription a été refusée "
                    "par l'administrateur."
                )
            },
            status=status.HTTP_403_FORBIDDEN
        )

    if company.status != Company.Status.APPROVED:
        return Response(
            {"message": "Votre compte n'est pas autorisé à se connecter."},
            status=status.HTTP_403_FORBIDDEN
        )

    # Les identifiants sont corrects : envoyer le code OTP
    try:
        success, message = send_email_otp(user.email, "login")
    except Exception:
        return Response(
            {"message": "Impossible d'envoyer le code. Réessayez plus tard."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    if not success:
        return Response(
            {"message": message},
            status=status.HTTP_429_TOO_MANY_REQUESTS
        )

    return Response(
        {
            "message": "Code OTP envoyé à votre adresse email.",
            "email": user.email,
            "requires_otp": True,
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# US2 - LOGIN : VERIFIER OTP ET GENERER JWT
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def verify_login_otp(request):

    email = str(request.data.get("email", "")).strip().lower()
    otp = str(request.data.get("otp", "")).strip()

    if not email or not otp:
        return Response(
            {"message": "Email et code OTP obligatoires."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.filter(email__iexact=email).first()

    if user is None or user.role != User.Role.PROFESSIONAL:
        return Response(
            {"message": "Compte professionnel introuvable."},
            status=status.HTTP_404_NOT_FOUND
        )

    if not user.is_active:
        return Response(
            {"message": "Votre compte est désactivé."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        company = user.company
    except Company.DoesNotExist:
        return Response(
            {"message": "Aucune entreprise associée à ce compte."},
            status=status.HTTP_403_FORBIDDEN
        )

    # Recontrôler le statut avant de délivrer les tokens
    if company.status != Company.Status.APPROVED:
        return Response(
            {"message": "Votre compte n'est pas autorisé à se connecter."},
            status=status.HTTP_403_FORBIDDEN
        )

    success, message = verify_email_otp(email, otp, "login")

    if not success:
        return Response(
            {"message": message},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not consume_verified_email(email, "login"):
        return Response(
            {"message": "Vérification OTP invalide ou expirée."},
            status=status.HTTP_403_FORBIDDEN
        )

    # OTP correct : générer les tokens JWT
    refresh = RefreshToken.for_user(user)

    return Response(
        {
            "message": "Connexion réussie.",
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "phone": user.phone,
                "role": user.role,
                "company_name": company.company_name,
            }
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# US28 - LOGIN ADMIN
# ==========================================

@api_view(["POST"])
@permission_classes([AllowAny])
def login_admin(request):

    email = str(request.data.get("email", "")).strip().lower()
    password = request.data.get("password", "")

    if not email or not password:
        return Response(
            {"message": "Veuillez saisir votre email et votre mot de passe."},
            status=status.HTTP_400_BAD_REQUEST
        )

    admin_user = User.objects.filter(email__iexact=email).first()

    if admin_user is None or not admin_user.check_password(password):
        return Response(
            {"message": "Email ou mot de passe incorrect."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    if not admin_user.is_active:
        return Response(
            {"message": "Ce compte administrateur est désactivé."},
            status=status.HTTP_403_FORBIDDEN
        )

    if not admin_user.is_staff or not admin_user.is_superuser:
        return Response(
            {"message": "Accès réservé à l'administrateur."},
            status=status.HTTP_403_FORBIDDEN
        )

    refresh = RefreshToken.for_user(admin_user)

    return Response(
        {
            "message": "Connexion administrateur réussie.",
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": admin_user.id,
                "email": admin_user.email,
                "first_name": admin_user.first_name,
                "last_name": admin_user.last_name,
                "role": "admin",
            }
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# US29 - CONSULTATION DES COMPTES PROFESSIONNELS
# ==========================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_pending_companies(request):

    if not request.user.is_staff or not request.user.is_superuser:
        return Response(
            {"message": "Accès réservé à l'administrateur."},
            status=status.HTTP_403_FORBIDDEN
        )

    companies = Company.objects.all().select_related(
        "owner"
    ).order_by("-created_at")

    serializer = PendingCompanySerializer(
        companies,
        many=True,
        context={"request": request}
    )

    return Response(
        {
            "count": companies.count(),
            "companies": serializer.data
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# US30 - ACCEPTER UNE ENTREPRISE
# ==========================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_company(request, company_id):

    if not request.user.is_staff or not request.user.is_superuser:
        return Response(
            {"message": "Accès réservé à l'administrateur."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        company = Company.objects.get(id=company_id)
    except Company.DoesNotExist:
        return Response(
            {"message": "Entreprise introuvable."},
            status=status.HTTP_404_NOT_FOUND
        )

    if company.status != Company.Status.PENDING:
        return Response(
            {"message": "Cette demande a déjà été traitée."},
            status=status.HTTP_400_BAD_REQUEST
        )

    company.status = Company.Status.APPROVED
    company.save(update_fields=["status"])

    return Response(
        {
            "message": "Entreprise acceptée avec succès.",
            "company_id": company.id,
            "status": company.status,
        },
        status=status.HTTP_200_OK
    )


# ==========================================
# US31 - REFUSER UNE ENTREPRISE
# ==========================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def reject_company(request, company_id):

    if not request.user.is_staff or not request.user.is_superuser:
        return Response(
            {"message": "Accès réservé à l'administrateur."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        company = Company.objects.get(id=company_id)
    except Company.DoesNotExist:
        return Response(
            {"message": "Entreprise introuvable."},
            status=status.HTTP_404_NOT_FOUND
        )

    if company.status != Company.Status.PENDING:
        return Response(
            {"message": "Cette demande a déjà été traitée."},
            status=status.HTTP_400_BAD_REQUEST
        )

    company.status = Company.Status.REJECTED
    company.save(update_fields=["status"])

    return Response(
        {
            "message": "Entreprise refusée avec succès.",
            "company_id": company.id,
            "status": company.status,
        },
        status=status.HTTP_200_OK
    )