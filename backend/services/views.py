
from rest_framework import status, serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from accounts.models import Company
from .models import Service
from .serializers import ServiceSerializer


# ==========================================
# ENTREPRISE APPROUVEE DU PROFESSIONNEL
# ==========================================

def get_approved_company(user):
    if user.role != "professional":
        return None

    try:
        company = user.company
    except Company.DoesNotExist:
        return None

    if company.status != Company.Status.APPROVED:
        return None

    return company


# ==========================================
# SERVICES PUBLICS - PAGE D'ACCUEIL
# ==========================================

class PublicServiceSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(
        source="company.company_name",
        read_only=True
    )

    class Meta:
        model = Service
        fields = [
            "id",
            "name",
            "description",
            "price",
            "duration",
            "company_name",
        ]


@api_view(["GET"])
@permission_classes([AllowAny])
def public_services(request):

    services = Service.objects.filter(
        is_active=True,
        company__status=Company.Status.APPROVED
    ).select_related("company").order_by("-created_at")

    serializer = PublicServiceSerializer(services, many=True)

    return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# US7 - CONSULTER ET AJOUTER DES SERVICES
# ==========================================

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def manage_services(request):

    company = get_approved_company(request.user)

    if company is None:
        return Response(
            {"message": "Accès réservé aux professionnels ayant un compte validé."},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == "GET":
        services = Service.objects.filter(
            company=company
        ).order_by("-created_at")

        serializer = ServiceSerializer(services, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    serializer = ServiceSerializer(data=request.data)

    if serializer.is_valid():
        service = serializer.save(company=company)

        return Response(
            {
                "message": "Service ajouté avec succès.",
                "service": ServiceSerializer(service).data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# ==========================================
# US7 - MODIFIER ET SUPPRIMER UN SERVICE
# ==========================================

@api_view(["GET", "PUT", "PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def service_detail(request, service_id):

    company = get_approved_company(request.user)

    if company is None:
        return Response(
            {"message": "Accès réservé aux professionnels ayant un compte validé."},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        service = Service.objects.get(
            id=service_id,
            company=company
        )
    except Service.DoesNotExist:
        return Response(
            {"message": "Service introuvable."},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == "GET":
        serializer = ServiceSerializer(service)
        return Response(serializer.data, status=status.HTTP_200_OK)

    if request.method in ["PUT", "PATCH"]:
        serializer = ServiceSerializer(
            service,
            data=request.data,
            partial=(request.method == "PATCH")
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                {
                    "message": "Service modifié avec succès.",
                    "service": serializer.data
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    service.delete()

    return Response(
        {"message": "Service supprimé avec succès."},
        status=status.HTTP_200_OK
    )
