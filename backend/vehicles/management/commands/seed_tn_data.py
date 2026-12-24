import os
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from vehicles.models import PromoBanner, Vehicle

INITIAL_VEHICLES = [
    {
        "name": "Toyota Innova",
        "slug": "toyota-innova",
        "brand": "Toyota",
        "category": "Family Car",
        "body_type_3d": "mpv",
        "daily_price": Decimal("3500.00"),
        "is_sample_price": True,
        "transmission": "Manual",
        "fuel_type": "Diesel",
        "seating_capacity": 7,
        "air_conditioning": "Dual-Zone AC with Rear Vents",
        "luggage_capacity": "4-5 Large Bags",
        "mileage_info": "Editable sample spec",
        "engine_info": "Editable sample spec (confirm variant)",
        "color_name": "Pearl White",
        "color_hex": "#e8edf5",
        "image_url": "/images/toyota-innova.jpg",
        "gallery_urls": ["/images/toyota-innova.jpg"],
        "model_3d_url": "",
        "features": [
            "7-Seater Spacious Cabin",
            "Rear AC Vents",
            "Highway Cruise Comfort",
            "Generous Luggage Space",
            "Bluetooth Infotainment",
            "Reverse Parking Assist",
        ],
        "description": (
            "Spacious multi-purpose vehicle ideal for family outings, airport transfers, "
            "and long highway road trips from Hyderabad. Pricing and exact variant "
            "specifications shown are editable sample values."
        ),
        "availability_status": "available",
        "is_featured": True,
        "display_order": 1,
    },
    {
        "name": "Hyundai Creta",
        "slug": "hyundai-creta",
        "brand": "Hyundai",
        "category": "SUV",
        "body_type_3d": "suv",
        "daily_price": Decimal("2800.00"),
        "is_sample_price": True,
        "transmission": "Automatic",
        "fuel_type": "Petrol",
        "seating_capacity": 5,
        "air_conditioning": "Automatic Climate Control",
        "luggage_capacity": "4 Bags",
        "mileage_info": "Editable sample spec",
        "engine_info": "Editable sample spec (confirm variant)",
        "color_name": "Midnight Blue",
        "color_hex": "#162d59",
        "image_url": "/images/hyundai-creta.jpg",
        "gallery_urls": ["/images/hyundai-creta.jpg"],
        "model_3d_url": "",
        "features": [
            "Commanding SUV Stance",
            "Automatic Climate Control",
            "Rear Camera & Sensors",
            "Connected Infotainment",
            "LED Daytime Running Lights",
            "Comfortable Highway Suspension",
        ],
        "description": (
            "Bold mid-size SUV combining elevated ground clearance, refined cabin comfort, "
            "and effortless highway cruising. Pricing and exact variant details are "
            "editable sample values."
        ),
        "availability_status": "available",
        "is_featured": True,
        "display_order": 2,
    },
    {
        "name": "Maruti Suzuki Baleno",
        "slug": "maruti-suzuki-baleno",
        "brand": "Maruti Suzuki",
        "category": "Hatchback",
        "body_type_3d": "hatchback",
        "daily_price": Decimal("1800.00"),
        "is_sample_price": True,
        "transmission": "Manual",
        "fuel_type": "Petrol",
        "seating_capacity": 5,
        "air_conditioning": "Automatic Climate Control",
        "luggage_capacity": "3 Bags",
        "mileage_info": "Editable sample spec",
        "engine_info": "Editable sample spec (confirm variant)",
        "color_name": "Electric Blue",
        "color_hex": "#1d4ed8",
        "image_url": "/images/maruti-baleno.jpg",
        "gallery_urls": ["/images/maruti-baleno.jpg"],
        "model_3d_url": "",
        "features": [
            "Premium Wide-Body Cabin",
            "Touchscreen Infotainment",
            "Smooth City Handling",
            "Rear AC Vents",
            "Keyless Entry",
            "Spacious Boot",
        ],
        "description": (
            "Refined premium hatchback built for smooth Hyderabad city drives and weekend "
            "getaways. Pricing and exact variant specifications are editable sample values."
        ),
        "availability_status": "available",
        "is_featured": True,
        "display_order": 3,
    },
    {
        "name": "Maruti Suzuki Swift",
        "slug": "maruti-suzuki-swift",
        "brand": "Maruti Suzuki",
        "category": "Hatchback",
        "body_type_3d": "hatchback",
        "daily_price": Decimal("1500.00"),
        "is_sample_price": True,
        "transmission": "Manual",
        "fuel_type": "Petrol",
        "seating_capacity": 5,
        "air_conditioning": "Manual / Auto AC",
        "luggage_capacity": "2 Bags",
        "mileage_info": "Editable sample spec",
        "engine_info": "Editable sample spec (confirm variant)",
        "color_name": "Racing Red",
        "color_hex": "#dc2626",
        "image_url": "/images/maruti-swift.jpg",
        "gallery_urls": ["/images/maruti-swift.jpg"],
        "model_3d_url": "",
        "features": [
            "Agile Compact Footprint",
            "Easy Urban Parking",
            "Sporty Styling",
            "Bluetooth Audio",
            "Efficient Daily Commute",
            "Air Conditioned Cabin",
        ],
        "description": (
            "Zippy, sporty compact hatchback that makes navigating city traffic effortless "
            "and fun. Pricing and exact variant details are editable sample values."
        ),
        "availability_status": "available",
        "is_featured": True,
        "display_order": 4,
    },
]


class Command(BaseCommand):
    help = "Seed initial sample vehicles, draft promo banner, and optional admin user."

    def handle(self, *args, **options):
        created_count = 0
        for data in INITIAL_VEHICLES:
            _, created = Vehicle.objects.update_or_create(
                slug=data["slug"], defaults=data
            )
            if created:
                created_count += 1
        self.stdout.write(
            self.style.SUCCESS(
                f"Vehicles ready: {len(INITIAL_VEHICLES)} total ({created_count} newly created)."
            )
        )

        # Keep promotional banner inactive by default until validity is confirmed by the business
        banner, banner_created = PromoBanner.objects.get_or_create(
            title="Seasonal Self-Drive Offer — Confirm Validity Before Publishing",
            defaults={
                "subtitle": (
                    "Editable promotional banner (e.g., festival or weekend specials). "
                    "Enable this banner from the Admin Dashboard once offer terms and dates are confirmed."
                ),
                "badge_text": "DRAFT PROMO",
                "cta_text": "Explore Fleet",
                "cta_link": "/fleet",
                "accent": "yellow",
                "is_active": False,
            },
        )
        if banner_created:
            self.stdout.write(self.style.SUCCESS(f"Created draft promo banner: {banner.title}"))

        # Note: Do NOT seed fake customer reviews.

        admin_username = os.getenv("TN_ADMIN_USERNAME", "").strip()
        admin_password = os.getenv("TN_ADMIN_PASSWORD", "").strip()
        admin_email = os.getenv("TN_ADMIN_EMAIL", "admin@tnselfdrives.example").strip()
        if admin_username and admin_password:
            User = get_user_model()
            user, created = User.objects.get_or_create(
                username=admin_username,
                defaults={
                    "email": admin_email,
                    "is_staff": True,
                    "is_superuser": True,
                },
            )
            if created:
                user.set_password(admin_password)
                user.save()
                self.stdout.write(self.style.SUCCESS(f"Created admin user '{admin_username}'."))
            else:
                self.stdout.write(f"Admin user '{admin_username}' already exists.")
        else:
            self.stdout.write(
                self.style.WARNING(
                    "TN_ADMIN_USERNAME / TN_ADMIN_PASSWORD not set — skipped admin user bootstrap."
                )
            )
