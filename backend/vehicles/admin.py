from django.contrib import admin

from .models import ContactMessage, CustomerReview, PromoBanner, Vehicle


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "daily_price", "is_sample_price", "availability_status", "is_featured", "is_active")
    list_filter = ("category", "transmission", "fuel_type", "availability_status", "is_active")
    search_fields = ("name", "brand")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(PromoBanner)
class PromoBannerAdmin(admin.ModelAdmin):
    list_display = ("title", "badge_text", "accent", "is_active", "starts_at", "ends_at", "updated_at")
    list_filter = ("is_active", "accent")


@admin.register(CustomerReview)
class CustomerReviewAdmin(admin.ModelAdmin):
    list_display = ("customer_name", "vehicle", "rating", "is_verified", "is_published", "created_at")
    list_filter = ("is_verified", "is_published", "rating")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone", "email", "subject", "is_read", "created_at")
    list_filter = ("is_read",)
