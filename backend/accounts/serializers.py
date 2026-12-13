from rest_framework import serializers
from django.db import transaction
from django.core.validators import FileExtensionValidator
import dns.resolver

from .models import User, Company, validate_file_size
from .phone import normalize_tn_phone


# Validations communes à l'inscription client et professionnel
class RegistrationValidationMixin:

    def validate_email(self, value):

        value = value.strip().lower()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Cette adresse email est déjà utilisée sur RendezVousPro."
            )

        domain = value.split("@")[-1]

        try:
            dns.resolver.resolve(domain, "MX")

        except dns.resolver.NXDOMAIN:
            raise serializers.ValidationError(
                "Ce domaine email n'existe pas."
            )

        except dns.resolver.NoAnswer:
            raise serializers.ValidationError(
                "Ce domaine ne possède pas de serveur de réception email (MX)."
            )

        except dns.resolver.NoNameservers:
            raise serializers.ValidationError(
                "Impossible de vérifier ce domaine email actuellement."
            )

        except dns.exception.Timeout:
            raise serializers.ValidationError(
                "La vérification email a expiré. Réessayez."
            )

        except dns.exception.DNSException:
            raise serializers.ValidationError(
                "Erreur lors de la vérification du domaine email."
            )

        return value

    def validate_phone(self, value):

        try:
            phone = normalize_tn_phone(value)
        except ValueError as error:
            raise serializers.ValidationError(str(error))

        if User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError(
                "Ce numéro de téléphone est déjà utilisé."
            )

        return phone


class ProfessionalRegisterSerializer(
    RegistrationValidationMixin,
    serializers.Serializer
):

    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)

    email = serializers.EmailField()

    phone = serializers.CharField(max_length=20)

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    company_name = serializers.CharField(max_length=150)
    sector = serializers.CharField(max_length=100)

    city = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True
    )

    description = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True
    )

    verification_document = serializers.FileField(
        required=True,
        write_only=True,
        validators=[
            FileExtensionValidator(
                allowed_extensions=["pdf", "jpg", "jpeg", "png"]
            ),
            validate_file_size,
        ]
    )

    @transaction.atomic
    def create(self, validated_data):

        password = validated_data.pop("password")

        verification_document = validated_data.pop(
            "verification_document"
        )

        user = User.objects.create_user(
            email=validated_data["email"],
            password=password,
            first_name=validated_data["first_name"],
            last_name=validated_data["last_name"],
            phone=validated_data["phone"],
            role=User.Role.PROFESSIONAL
        )

        Company.objects.create(
            owner=user,
            company_name=validated_data["company_name"],
            sector=validated_data["sector"],
            city=validated_data.get("city", ""),
            description=validated_data.get("description", "").strip(),
            verification_document=verification_document,
            status=Company.Status.PENDING
        )

        return user


# ==========================================
# INSCRIPTION CLIENT
# ==========================================

class ClientRegisterSerializer(
    RegistrationValidationMixin,
    serializers.Serializer
):

    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)

    email = serializers.EmailField()

    phone = serializers.CharField(max_length=20)

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    def create(self, validated_data):

        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data["first_name"],
            last_name=validated_data["last_name"],
            phone=validated_data["phone"],
            role=User.Role.CLIENT
        )


# ==========================================
# US29 - CONSULTATION DES PROFESSIONNELS
# ==========================================

class PendingCompanySerializer(serializers.ModelSerializer):

    owner_email = serializers.EmailField(
        source="owner.email",
        read_only=True
    )

    owner_phone = serializers.CharField(
        source="owner.phone",
        read_only=True
    )

    owner_first_name = serializers.CharField(
        source="owner.first_name",
        read_only=True
    )

    owner_last_name = serializers.CharField(
        source="owner.last_name",
        read_only=True
    )

    verification_document = serializers.FileField(
        read_only=True,
        use_url=True
    )

    class Meta:
        model = Company

        fields = [
            "id",
            "company_name",
            "sector",
            "city",
            "owner_email",
            "owner_phone",
            "owner_first_name",
            "owner_last_name",
            "verification_document",
            "status",
            "created_at",
        ]

        read_only_fields = fields