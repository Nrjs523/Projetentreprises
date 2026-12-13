from django.urls import path

from .views import (
    send_register_otp,
    verify_register_otp,
    register_professional,
    login_professional,
    verify_login_otp,
    login_admin,
    list_pending_companies,
    approve_company,
    reject_company,
    register_client,
    login_client,
)

from .public_views import (
    public_companies,
    public_company_detail,
)

urlpatterns = [
    # US1 - Inscription avec OTP
    path(
        "register/send-otp/",
        send_register_otp,
        name="send_register_otp"
    ),
    path(
        "register/verify-otp/",
        verify_register_otp,
        name="verify_register_otp"
    ),
    path(
        "register/professional/",
        register_professional,
        name="register_professional"
    ),

    # US2 - Connexion professionnelle
    path(
        "login/professional/",
        login_professional,
        name="login_professional"
    ),
    path(
        "login/professional/verify-otp/",
        verify_login_otp,
        name="verify_login_otp"
    ),

    # US28 - Connexion administrateur
    path(
        "login/admin/",
        login_admin,
        name="login_admin"
    ),

    # Entreprises validées visibles par les visiteurs (accueil)
    path(
        "companies/public/",
        public_companies,
        name="public_companies"
    ),

    path(
        "companies/<int:company_id>/public/",
        public_company_detail,
        name="public_company_detail"
    ),

    # US29 - Consultation des demandes
    path(
        "admin/pending-companies/",
        list_pending_companies,
        name="list_pending_companies"
    ),
    # US30 - Accepter une entreprise
    path(
        "admin/companies/<int:company_id>/approve/",
        approve_company,
        name="approve_company"
    ),

    # US31 - Refuser une entreprise
    path(
        "admin/companies/<int:company_id>/reject/",
        reject_company,
        name="reject_company"
    ),
    # Inscription et connexion client
    path(
        "register/client/",
        register_client,
        name="register_client"
    ),
    path(
        "login/client/",
        login_client,
        name="login_client"
    ),
]