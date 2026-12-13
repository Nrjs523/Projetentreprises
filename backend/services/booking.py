from datetime import date, datetime, time, timedelta

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from accounts.models import Company
from .models import Appointment, Service, WorkingHours
from .views import get_approved_company

BUSY = ["pending", "confirmed"]


def error(message, code=400):
    return Response({"message": message}, status=code)


def bookable(service_id):
    return get_object_or_404(
        Service,
        id=service_id,
        is_active=True,
        company__status=Company.Status.APPROVED,
    )


def free_slots(service, day, everything=False):
    """Créneaux libres ; avec everything=True, tous les créneaux du jour."""
    hours = WorkingHours.objects.filter(company=service.company).first()
    if not hours or day.weekday() not in hours.days:
        return []

    length = timedelta(minutes=service.duration)
    busy = Appointment.objects.filter(
        service__company=service.company,
        date=day,
        status__in=BUSY,
    ).select_related("service")
    taken = [
        (
            datetime.combine(day, a.time),
            datetime.combine(day, a.time) + timedelta(minutes=a.service.duration),
        )
        for a in busy
    ]

    now = timezone.localtime().replace(tzinfo=None)
    start = datetime.combine(day, hours.start)
    end = datetime.combine(day, hours.end)
    slots = []

    while start + length <= end:
        if everything or (start > now and all(start + length <= a or start >= b for a, b in taken)):
            slots.append(start.strftime("%H:%M"))
        start += timedelta(minutes=30)

    return slots


@api_view(["GET"])
@permission_classes([AllowAny])
def slots(request, service_id):
    try:
        day = date.fromisoformat(request.query_params.get("date", ""))
    except ValueError:
        return error("Date invalide.")

    service = bookable(service_id)
    free = free_slots(service, day)

    if request.query_params.get("all"):
        return Response({"all": free_slots(service, day, True), "free": free})

    return Response(free)


@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def working_hours(request):
    company = get_approved_company(request.user)
    if company is None:
        return error("Accès réservé aux professionnels validés.", 403)

    if request.method == "PUT":
        try:
            start = time.fromisoformat(request.data["start"])
            end = time.fromisoformat(request.data["end"])
            days = sorted({int(d) for d in request.data["days"] if 0 <= int(d) <= 6})
        except (KeyError, TypeError, ValueError):
            return error("Horaires invalides.")

        if start >= end or not days:
            return error("Choisissez au moins un jour et une fermeture après l'ouverture.")

        WorkingHours.objects.update_or_create(
            company=company,
            defaults={"start": start, "end": end, "days": days},
        )

    h = WorkingHours.objects.filter(company=company).first()
    if not h:
        return Response(None)

    return Response({
        "start": h.start.strftime("%H:%M"),
        "end": h.end.strftime("%H:%M"),
        "days": h.days,
    })


def as_dict(a):
    return {
        "id": a.id,
        "status": a.status,
        "status_label": a.get_status_display(),
        "date": a.date.strftime("%d/%m/%Y"),
        "time": a.time.strftime("%H:%M"),
        "service": a.service.name,
        "company": a.service.company.company_name,
        "client": f"{a.client.first_name} {a.client.last_name}",
        "phone": a.client.phone,
    }


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def appointments(request):
    user = request.user

    if request.method == "GET":
        if user.role == "client":
            items = Appointment.objects.filter(client=user)
        else:
            company = get_approved_company(user)
            if company is None:
                return error("Accès refusé.", 403)
            items = Appointment.objects.filter(service__company=company)

        items = items.select_related("client", "service__company").order_by("-date", "-time")
        return Response([as_dict(a) for a in items])

    if user.role != "client" or user.is_staff:
        return error("Seul un client peut réserver.", 403)

    try:
        service = bookable(int(request.data["service"]))
        day = date.fromisoformat(request.data["date"])
        slot = time.fromisoformat(request.data["time"])
    except (KeyError, TypeError, ValueError):
        return error("Réservation invalide.")

    with transaction.atomic():
        # Verrou : deux clients ne peuvent pas prendre le même créneau
        Company.objects.select_for_update().get(pk=service.company_id)
        if slot.strftime("%H:%M") not in free_slots(service, day):
            return error("Ce créneau n'est plus disponible.", 409)
        a = Appointment.objects.create(client=user, service=service, date=day, time=slot)

    return Response(as_dict(a), status=201)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def decide(request, appointment_id):
    company = get_approved_company(request.user)
    if company is None:
        return error("Accès refusé.", 403)

    a = get_object_or_404(Appointment, id=appointment_id, service__company=company)
    new = request.data.get("status")

    if a.status != "pending" or new not in ("confirmed", "refused"):
        return error("Cette demande ne peut pas être modifiée.")

    a.status = new
    a.save(update_fields=["status"])
    return Response(as_dict(a))