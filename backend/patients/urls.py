from rest_framework.routers import DefaultRouter

from .views import AppointmentViewSet, ClinicianViewSet, PatientViewSet

router = DefaultRouter()
router.register(r"patients", PatientViewSet, basename="patient")
router.register(r"clinicians", ClinicianViewSet, basename="clinician")
router.register(r"appointments", AppointmentViewSet, basename="appointment")

urlpatterns = router.urls
