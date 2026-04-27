from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from .models import Appointment, Clinician, Patient
from .serializers import (
    AppointmentSerializer,
    ClinicianSerializer,
    PatientSerializer,
)


def _require_clinic(user):
    if user.clinic_id is None:
        raise PermissionDenied("User is not assigned to a clinic.")
    return user.clinic


class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer

    def get_queryset(self):
        clinic = _require_clinic(self.request.user)
        return (
            Patient.objects.filter(clinic=clinic)
            .prefetch_related("appointments__clinicians")
        )

    def perform_create(self, serializer):
        clinic = _require_clinic(self.request.user)
        serializer.save(clinic=clinic)

    @action(detail=True, methods=["post"], url_path="appointments")
    def add_appointment(self, request, pk=None):
        patient = self.get_object()
        serializer = AppointmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        clinicians = serializer.validated_data.get("clinicians", [])
        for clinician in clinicians:
            if clinician.clinic_id != patient.clinic_id:
                raise ValidationError(
                    "Clinician does not belong to this clinic."
                )
        appointment = serializer.save(patient=patient)
        return Response(
            AppointmentSerializer(appointment).data,
            status=status.HTTP_201_CREATED,
        )


class ClinicianViewSet(viewsets.ModelViewSet):
    serializer_class = ClinicianSerializer

    def get_queryset(self):
        clinic = _require_clinic(self.request.user)
        return Clinician.objects.filter(clinic=clinic)

    def perform_create(self, serializer):
        clinic = _require_clinic(self.request.user)
        serializer.save(clinic=clinic)


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        clinic = _require_clinic(self.request.user)
        return Appointment.objects.filter(patient__clinic=clinic)
