from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.core.validators import FileExtensionValidator
from django.core.exceptions import ValidationError


# Vérifier que le document ne dépasse pas 5 Mo
def validate_file_size(value):
    max_size = 5 * 1024 * 1024  # 5 Mo

    if value.size > max_size:
        raise ValidationError(
            "Le fichier ne doit pas dépasser 5 Mo."
        )

# Gestion personnalisée des utilisateurs
class UserManager(BaseUserManager):

    use_in_migrations = True

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse email est obligatoire")

        email = self.normalize_email(email)

        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Un superuser doit avoir is_staff=True")

        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Un superuser doit avoir is_superuser=True")

        return self.create_user(email, password, **extra_fields)


# Modèle utilisateur
class User(AbstractUser):

    class Role(models.TextChoices):
        CLIENT = "client", "Client"
        PROFESSIONAL = "professional", "Professionnel"

    username = None

    email = models.EmailField(unique=True)

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CLIENT
    )
    phone = models.CharField(
        max_length=20,
        unique=True,
        null=True,
        blank=True
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email


# Modèle entreprise
class Company(models.Model):

    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        APPROVED = "approved", "Approuvée"
        REJECTED = "rejected", "Refusée"

    owner = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="company"
    )

    company_name = models.CharField(max_length=150)
    sector = models.CharField(max_length=100)
    city = models.CharField(max_length=100, blank=True)

    # Description affichée sur la carte publique de l'entreprise
    description = models.TextField(blank=True)

    # Document justificatif obligatoire lors d'une nouvelle inscription
    verification_document = models.FileField(
        upload_to="verification_documents/%Y/%m/",
        validators=[
            FileExtensionValidator(
                allowed_extensions=["pdf", "jpg", "jpeg", "png"]
            ),
            validate_file_size,
        ],
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.company_name