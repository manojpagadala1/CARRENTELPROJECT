from django.contrib import admin

from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        "reference_code",
        "customer_name",
        "mobile_number",
        "vehicle",
        "pickup_date",
        "return_date",
        "estimated_amount",
        "status",
    )
    list_filter = ("status", "pickup_date", "vehicle")
    search_fields = ("reference_code", "customer_name", "mobile_number", "email")
    readonly_fields = ("reference_code", "created_at", "updated_at")
