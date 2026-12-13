
from django.db import models
from django.conf import settings


class Service(models.Model):

    company = models.ForeignKey(
        "accounts.Company",
        on_delete=models.CASCADE,
        related_name="services"
    )

    name = models.CharField(max_length=150)

    description = models.TextField(blank=True)

    price = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    duration = models.PositiveIntegerField(
        help_text="Durée en minutes"
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
class WorkingHours(models.Model):
    company = models.OneToOneField("accounts.Company", on_delete=models.CASCADE, related_name="working_hours")
    start = models.TimeField()
    end = models.TimeField()
    days = models.JSONField(default=list)  # 0 = lundi ... 6 = dimanche


class Appointment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        CONFIRMED = "confirmed", "Confirmé"
        REFUSED = "refused", "Refusé"

    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="appointments")
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="appointments")
    date = models.DateField()
    time = models.TimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
