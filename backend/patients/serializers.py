from rest_framework import serializers

from .models import Appointment, Clinician, Patient


class ClinicianSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinician
        fields = ("id", "first_name", "last_name", "role")


class AppointmentSerializer(serializers.ModelSerializer):
    clinicians = ClinicianSerializer(many=True, read_only=True)
    clinician_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        write_only=True,
        queryset=Clinician.objects.all(),
        source="clinicians",
        required=False,
    )

    class Meta:
        model = Appointment
        fields = (
            "id",
            "patient",
            "scheduled_for",
            "reason",
            "clinicians",
            "clinician_ids",
        )
        read_only_fields = ("patient",)


class PatientSerializer(serializers.ModelSerializer):
    appointments = AppointmentSerializer(many=True, read_only=True)

    class Meta:
        model = Patient
        fields = (
            "id",
            "first_name",
            "last_name",
            "date_of_birth",
            "email",
            "phone",
            "appointments",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")
