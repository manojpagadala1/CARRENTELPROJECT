from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from bookings.models import Booking
from vehicles.models import PromoBanner, Vehicle


class TNSelfDrivesAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.vehicle = Vehicle.objects.create(
            name="Hyundai Creta",
            slug="hyundai-creta",
            brand="Hyundai",
            category="SUV",
            body_type_3d="suv",
            daily_price=Decimal("2800.00"),
            is_sample_price=True,
            transmission="Automatic",
            fuel_type="Petrol",
            seating_capacity=5,
            availability_status="available",
            is_active=True,
        )
        self.draft_banner = PromoBanner.objects.create(
            title="Unconfirmed Offer",
            badge_text="DRAFT",
            is_active=False,
        )
        User = get_user_model()
        self.admin = User.objects.create_superuser(
            username="testadmin",
            email="admin@example.com",
            password="StrongPassword!123",
        )

    def test_health_and_public_vehicles(self):
        res = self.client.get("/api/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "ok")

        res = self.client.get("/api/vehicles/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.json()["results"]), 1)

        res = self.client.get("/api/vehicles/hyundai-creta/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["name"], "Hyundai Creta")

    def test_draft_banner_hidden_publicly(self):
        res = self.client.get("/api/banners/active/")
        self.assertEqual(res.status_code, 204)

    def test_booking_validation_and_creation_and_lookup(self):
        tomorrow = date.today() + timedelta(days=1)
        three_days = date.today() + timedelta(days=3)

        # Invalid date order
        bad = self.client.post(
            "/api/bookings/",
            {
                "vehicle": self.vehicle.id,
                "customer_name": "Arjun Rao",
                "mobile_number": "9876543210",
                "email": "arjun@example.com",
                "pickup_location": "Madhapur",
                "dropoff_location": "Madhapur",
                "pickup_date": str(three_days),
                "pickup_time": "09:00",
                "return_date": str(tomorrow),
                "return_time": "09:00",
            },
            format="json",
        )
        self.assertEqual(bad.status_code, 400)

        # Valid booking request (2 full days)
        ok = self.client.post(
            "/api/bookings/",
            {
                "vehicle": self.vehicle.id,
                "customer_name": "Arjun Rao",
                "mobile_number": "9876543210",
                "email": "arjun@example.com",
                "pickup_location": "Ayyappa Society, Madhapur",
                "dropoff_location": "Ayyappa Society, Madhapur",
                "pickup_date": str(tomorrow),
                "pickup_time": "09:00",
                "return_date": str(three_days),
                "return_time": "09:00",
            },
            format="json",
        )
        self.assertEqual(ok.status_code, 201)
        data = ok.json()
        self.assertTrue(data["reference_code"].startswith("TN-"))
        self.assertEqual(data["estimated_days"], 2)
        self.assertEqual(Decimal(data["estimated_amount"]), Decimal("5600.00"))
        self.assertEqual(data["status"], "pending")

        # Lookup succeeds with matching mobile
        lookup_ok = self.client.get(
            f"/api/bookings/lookup/?ref={data['reference_code']}&mobile=9876543210"
        )
        self.assertEqual(lookup_ok.status_code, 200)

        # Lookup fails with wrong mobile
        lookup_bad = self.client.get(
            f"/api/bookings/lookup/?ref={data['reference_code']}&mobile=1111111111"
        )
        self.assertEqual(lookup_bad.status_code, 404)

    def test_contact_submission(self):
        res = self.client.post(
            "/api/contact/",
            {
                "full_name": "Priya",
                "phone": "9876543211",
                "email": "priya@example.com",
                "subject": "Weekend Trip",
                "message": "Looking for an SUV for this weekend.",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201)

    def test_admin_auth_and_mutations(self):
        # Unauthenticated admin requests must fail
        self.assertEqual(self.client.get("/api/bookings/").status_code, 401)
        self.assertEqual(self.client.get("/api/auth/stats/").status_code, 401)

        # Login with JWT
        login = self.client.post(
            "/api/auth/login/",
            {"username": "testadmin", "password": "StrongPassword!123"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        token = login.json()["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        stats = self.client.get("/api/auth/stats/")
        self.assertEqual(stats.status_code, 200)
        self.assertEqual(stats.json()["total_vehicles"], 1)

        # Publish banner and verify it becomes active publicly
        pub = self.client.patch(
            f"/api/banners/{self.draft_banner.id}/",
            {"is_active": True},
            format="json",
        )
        self.assertEqual(pub.status_code, 200)
        self.client.credentials()
        active = self.client.get("/api/banners/active/")
        self.assertEqual(active.status_code, 200)
        self.assertEqual(active.json()["title"], "Unconfirmed Offer")

        # Update booking status via admin
        booking = Booking.objects.create(
            vehicle=self.vehicle,
            customer_name="Kiran",
            mobile_number="9988776655",
            email="kiran@example.com",
            pickup_location="Madhapur",
            dropoff_location="Madhapur",
            pickup_date=date.today() + timedelta(days=1),
            pickup_time="10:00:00",
            return_date=date.today() + timedelta(days=2),
            return_time="10:00:00",
            estimated_days=1,
            daily_rate_snapshot=Decimal("2800.00"),
            estimated_amount=Decimal("2800.00"),
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        upd = self.client.patch(
            f"/api/bookings/{booking.id}/update_status/",
            {"status": "confirmed", "admin_notes": "Confirmed over phone"},
            format="json",
        )
        self.assertEqual(upd.status_code, 200)
        self.assertEqual(upd.json()["status"], "confirmed")
