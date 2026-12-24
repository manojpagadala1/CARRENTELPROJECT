import math
import re
from datetime import datetime
from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from vehicles.models import Vehicle
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    vehicle_name = serializers.CharField(source="vehicle.name", read_only=True)
    vehicle_category = serializers.CharField(source="vehicle.category", read_only=True)
    vehicle_image_url = serializers.CharField(source="vehicle.image_url", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "reference_code",
            "vehicle",
            "vehicle_name",
            "vehicle_category",
            "vehicle_image_url",
            "customer_name",
            "mobile_number",
            "email",
            "pickup_location",
            "dropoff_location",
            "pickup_date",
            "pickup_time",
            "return_date",
            "return_time",
            "additional_requirements",
            "estimated_days",
            "daily_rate_snapshot",
            "estimated_amount",
            "is_sample_estimate",
            "status",
            "admin_notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "reference_code",
            "estimated_days",
            "daily_rate_snapshot",
            "estimated_amount",
            "is_sample_estimate",
            "status",
            "admin_notes",
            "created_at",
            "updated_at",
        ]

    def validate_mobile_number(self, value):
        digits = re.sub(r"\D", "", value)
        if len(digits) < 10 or len(digits) > 13:
            raise serializers.ValidationError("Enter a valid mobile number (10-13 digits).")
        return value.strip()

    def validate_vehicle(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Selected vehicle is not currently listed.")
        return value

    def validate(self, attrs):
        pickup_date = attrs.get("pickup_date")
        pickup_time = attrs.get("pickup_time")
        return_date = attrs.get("return_date")
        return_time = attrs.get("return_time")

        if not (pickup_date and pickup_time and return_date and return_time):
            return attrs

        today = timezone.localdate()
        if pickup_date < today:
            raise serializers.ValidationError(
                {"pickup_date": "Pickup date cannot be in the past."}
            )

        pickup_dt = datetime.combine(pickup_date, pickup_time)
        return_dt = datetime.combine(return_date, return_time)

        if return_date < pickup_date:
            raise serializers.ValidationError(
                {"return_date": "Return date cannot be earlier than pickup date."}
            )
        if return_dt <= pickup_dt:
            raise serializers.ValidationError(
                {"return_time": "Return date & time must be after pickup date & time."}
            )

        total_hours = (return_dt - pickup_dt).total_seconds() / 3600.0
        attrs["_estimated_days"] = max(1, math.ceil(total_hours / 24.0))
        return attrs

    def create(self, validated_data):
        days = validated_data.pop("_estimated_days", 1)
        vehicle: Vehicle = validated_data["vehicle"]
        rate = vehicle.daily_price
        amount = (rate * Decimal(days)).quantize(Decimal("0.01"))

        return Booking.objects.create(
            **validated_data,
            estimated_days=days,
            daily_rate_snapshot=rate,
            estimated_amount=amount,
            is_sample_estimate=vehicle.is_sample_price,
            status="pending",
        )


class BookingStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ["status", "admin_notes"]
