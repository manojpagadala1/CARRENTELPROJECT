from rest_framework import serializers

from .models import ContactMessage, CustomerReview, PromoBanner, Vehicle


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = [
            "id",
            "name",
            "slug",
            "brand",
            "category",
            "body_type_3d",
            "daily_price",
            "is_sample_price",
            "transmission",
            "fuel_type",
            "seating_capacity",
            "air_conditioning",
            "luggage_capacity",
            "mileage_info",
            "engine_info",
            "color_name",
            "color_hex",
            "image_url",
            "gallery_urls",
            "model_3d_url",
            "features",
            "description",
            "availability_status",
            "is_featured",
            "is_active",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class PromoBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoBanner
        fields = [
            "id",
            "title",
            "subtitle",
            "badge_text",
            "cta_text",
            "cta_link",
            "accent",
            "is_active",
            "starts_at",
            "ends_at",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]


class CustomerReviewSerializer(serializers.ModelSerializer):
    vehicle_name = serializers.CharField(source="vehicle.name", read_only=True, default="")

    class Meta:
        model = CustomerReview
        fields = [
            "id",
            "customer_name",
            "vehicle",
            "vehicle_name",
            "rating",
            "comment",
            "trip_label",
            "is_verified",
            "is_published",
            "created_at",
        ]
        read_only_fields = ["id", "is_verified", "created_at"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = [
            "id",
            "full_name",
            "phone",
            "email",
            "subject",
            "message",
            "is_read",
            "created_at",
        ]
        read_only_fields = ["id", "is_read", "created_at"]
