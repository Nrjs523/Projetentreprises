from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User, Company


# Administration des utilisateurs
@admin.register(User)
class CustomUserAdmin(UserAdmin):

    ordering = ("email",)

    list_display = (
        "email",
        "first_name",
        "last_name",
        "phone",
        "role",
        "is_staff",
    )
    search_fields = ("email", "first_name", "last_name", "phone")

    fieldsets = (
        (None, {
            "fields": ("email", "password")
        }),
        ("Informations personnelles", {
            "fields": ("first_name", "last_name", "role")
        }),
        ("Permissions", {
            "fields": (
                "is_active",
                "is_staff",
                "is_superuser",
                "groups",
                "user_permissions",
            )
        }),
        ("Dates importantes", {
            "fields": ("last_login", "date_joined")
        }),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": (
                "email",
                "password1",
                "password2",
                "role",
            ),
        }),
    )


# Administration des entreprises
@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):

    list_display = (
        "company_name",
        "owner",
        "sector",
        "status",
        "city",
        "created_at",
    )

    list_filter = ("status", "sector")

    search_fields = (
        "company_name",
        "owner__email",
    )

    readonly_fields = ("created_at",)

    fields = (
        "owner",
        "company_name",
        "sector",
        "city",
        "description",
        "verification_document",
        "status",
        "created_at",
    )