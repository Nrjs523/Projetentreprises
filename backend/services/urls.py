from django.urls import path

from . import booking
from .views import manage_services, service_detail, public_services

urlpatterns = [
    path("hours/", booking.working_hours),
    path("appointments/", booking.appointments),
    path("appointments/<int:appointment_id>/", booking.decide),
    path("<int:service_id>/slots/", booking.slots),
    path("public/", public_services, name="public_services"),
    path("", manage_services, name="manage_services"),
    path("<int:service_id>/", service_detail, name="service_detail"),
]