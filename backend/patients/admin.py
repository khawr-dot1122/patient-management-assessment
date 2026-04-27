from django.contrib import admin

from .models import Appointment, Clinician, Patient


@admin.register(Clinician)
class ClinicianAdmin(admin.ModelAdmin):
    list_display = ("id", "first_name", "last_name", "role", "clinic")
    list_filter = ("clinic",)


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("id", "first_name", "last_name", "clinic", "email", "phone")
    list_filter = ("clinic",)
    search_fields = ("first_name", "last_name", "email")


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("id", "patient", "scheduled_for", "reason")
    list_filter = ("scheduled_for",)
    filter_horizontal = ("clinicians",)
