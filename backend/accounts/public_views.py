from django.shortcuts import get_object_or_404

from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from services.models import Service

from .models import Company


# ==========================================
# CARTE PUBLIQUE D'UNE ENTREPRISE (ACCUEIL)
# ==========================================

class PublicCompanySerializer(serializers.ModelSerializer):
    services_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = [
            "id",
            "company_name",
            "sector",
            "city",
            "description",
            "services_count",
        ]

    def get_services_count(self, obj):
        # Annotation éventuelle pour éviter une requête par entreprise
        if hasattr(obj, "active_services_count"):
            return obj.active_services_count
        return obj.services.filter(is_active=True).count()


class PublicCompanyServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["id", "name", "description", "price", "duration"]


# Liste des entreprises validées par l'administrateur
@api_view(["GET"])
@permission_classes([AllowAny])
def public_companies(request):
    companies = (
        Company.objects.filter(status=Company.Status.APPROVED)
        .order_by("company_name")
    )

    return Response(
        PublicCompanySerializer(companies, many=True).data,
        status=status.HTTP_200_OK,
    )


# Une entreprise validée + tous ses services actifs
@api_view(["GET"])
@permission_classes([AllowAny])
def public_company_detail(request, company_id):
    # 404 si l'entreprise n'existe pas OU n'est pas validée
    company = get_object_or_404(
        Company,
        id=company_id,
        status=Company.Status.APPROVED,
    )

    services = company.services.filter(is_active=True).order_by("name")

    data = PublicCompanySerializer(company).data
    data["services"] = PublicCompanyServiceSerializer(services, many=True).data

    return Response(data, status=status.HTTP_200_OK)