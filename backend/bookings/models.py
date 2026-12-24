import secrets
from decimal import Decimal

from django.db import models
from django.utils import timezone

from vehicles.models import Vehicle


def generate_booking_reference():
    date_part = timezone.localdate().strftime("%Y%m%d")
    random_part = secrets.token_hex(2).upper()
    return f"TN-{date_part}-{random_part}"


class Booking(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("rejected", "Rejected"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    reference_code = models.CharField(max_length=24, unique=True, editable=False)
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name="bookings"
    )
    customer_name = models.CharField(max_length=120)
    mobile_number = models.CharField(max_length=20)
    email = models.EmailField()
    pickup_location = models.CharField(max_length=200)
    dropoff_location = models.CharField(max_length=200)
    pickup_date = models.DateField()
    pickup_time = models.TimeField()
    return_date = models.DateField()
    return_time = models.TimeField()
    additional_requirements = models.TextField(blank=True)

    estimated_days = models.PositiveIntegerField(default=1)
    daily_rate_snapshot = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal("0.00")
    )
    estimated_amount = models.DecimalField(
        max_digits=12, decimal_places=2, default=Decimal("0.00")
    )
    is_sample_estimate = models.BooleanField(default=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    admin_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.reference_code:
            ref = generate_booking_reference()
            while Booking.objects.filter(reference_code=ref).exists():
                ref = generate_booking_reference()
            self.reference_code = ref
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference_code} — {self.customer_name} ({self.vehicle.name})"
