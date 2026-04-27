from datetime import datetime, timedelta, timezone

from django.core.management.base import BaseCommand

from accounts.models import Clinic, User
from patients.models import Appointment, Clinician, Patient


class Command(BaseCommand):
    help = "Create a demo clinic, user, and a few patients/appointments."

    def handle(self, *args, **options):
        clinic, _ = Clinic.objects.get_or_create(
            name="Demo Clinic",
            defaults={"address": "123 Main St"},
        )

        user, created = User.objects.get_or_create(
            username="demo",
            defaults={
                "email": "demo@example.com",
                "clinic": clinic,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            user.set_password("demo12345")
            user.save()
        elif user.clinic_id != clinic.id:
            user.clinic = clinic
            user.save(update_fields=["clinic"])

        clinicians = []
        for first, last, role in [
            ("Alice", "Nguyen", "Doctor"),
            ("Bob", "Patel", "Nurse"),
            ("Carla", "Smith", "Doctor"),
        ]:
            clinician, _ = Clinician.objects.get_or_create(
                clinic=clinic,
                first_name=first,
                last_name=last,
                defaults={"role": role},
            )
            clinicians.append(clinician)

        sample_patients = [
            ("Jane", "Doe", "1985-04-12", "jane@example.com", "555-0101"),
            ("John", "Roe", "1978-11-03", "john@example.com", "555-0102"),
            ("Maria", "Garcia", "1992-07-22", "maria@example.com", "555-0103"),
        ]
        for first, last, dob, email, phone in sample_patients:
            patient, was_created = Patient.objects.get_or_create(
                clinic=clinic,
                first_name=first,
                last_name=last,
                defaults={
                    "date_of_birth": dob,
                    "email": email,
                    "phone": phone,
                },
            )
            if was_created:
                appt = Appointment.objects.create(
                    patient=patient,
                    scheduled_for=datetime.now(timezone.utc) + timedelta(days=3),
                    reason="Initial consultation",
                )
                appt.clinicians.add(clinicians[0], clinicians[1])

        self.stdout.write(
            self.style.SUCCESS(
                "Seed complete. Login: demo / demo12345"
            )
        )
