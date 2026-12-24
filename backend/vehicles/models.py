from django.db import models
from django.utils.text import slugify


class Vehicle(models.Model):
    CATEGORY_CHOICES = [
        ("Hatchback", "Hatchback"),
        ("Sedan", "Sedan"),
        ("SUV", "SUV"),
        ("Family Car", "Family Car"),
    ]

    TRANSMISSION_CHOICES = [
        ("Manual", "Manual"),
        ("Automatic", "Automatic"),
    ]

    FUEL_CHOICES = [
        ("Petrol", "Petrol"),
        ("Diesel", "Diesel"),
        ("CNG", "CNG"),
        ("Hybrid", "Hybrid"),
        ("Electric", "Electric"),
    ]

    BODY_TYPE_3D_CHOICES = [
        ("hatchback", "Hatchback"),
        ("sedan", "Sedan"),
        ("suv", "SUV"),
        ("mpv", "MPV"),
    ]

    AVAILABILITY_CHOICES = [
        ("available", "Available"),
        ("booked", "Booked"),
        ("maintenance", "Maintenance"),
    ]

    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    brand = models.CharField(max_length=60)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    body_type_3d = models.CharField(
        max_length=20, choices=BODY_TYPE_3D_CHOICES, default="suv"
    )
    daily_price = models.DecimalField(max_digits=10, decimal_places=2)
    is_sample_price = models.BooleanField(
        default=True,
        help_text="Flag to indicate editable sample pricing before live confirmation.",
    )
    transmission = models.CharField(max_length=20, choices=TRANSMISSION_CHOICES)
    fuel_type = models.CharField(max_length=20, choices=FUEL_CHOICES)
    seating_capacity = models.PositiveSmallIntegerField(default=5)
    air_conditioning = models.CharField(max_length=80, default="Automatic Climate Control")
    luggage_capacity = models.CharField(max_length=40, default="3 Bags")
    mileage_info = models.CharField(max_length=60, default="Editable sample spec")
    engine_info = models.CharField(max_length=80, default="Editable sample spec")
    color_name = models.CharField(max_length=50, default="Midnight Blue")
    color_hex = models.CharField(max_length=7, default="#1e3a8a")
    image_url = models.CharField(max_length=300, blank=True)
    gallery_urls = models.JSONField(default=list, blank=True)
    model_3d_url = models.CharField(
        max_length=300,
        blank=True,
        help_text="Optional path or URL to a .glb/.gltf 3D model.",
    )
    features = models.JSONField(default=list, blank=True)
    description = models.TextField(blank=True)
    availability_status = models.CharField(
        max_length=20, choices=AVAILABILITY_CHOICES, default="available"
    )
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)
            slug = base
            counter = 1
            while Vehicle.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.category})"


class PromoBanner(models.Model):
    ACCENT_CHOICES = [
        ("electric", "Electric Blue"),
        ("red", "Crimson Red"),
        ("yellow", "Amber Gold"),
    ]

    title = models.CharField(max_length=140)
    subtitle = models.CharField(max_length=260, blank=True)
    badge_text = models.CharField(max_length=40, default="UPDATE")
    cta_text = models.CharField(max_length=40, blank=True, default="Book Now")
    cta_link = models.CharField(max_length=200, blank=True, default="/book")
    accent = models.CharField(max_length=20, choices=ACCENT_CHOICES, default="yellow")
    is_active = models.BooleanField(
        default=False,
        help_text="Only active banners are shown publicly. Confirm validity before enabling.",
    )
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_active", "-updated_at"]

    def __str__(self):
        state = "Active" if self.is_active else "Draft"
        return f"[{state}] {self.title}"


class CustomerReview(models.Model):
    customer_name = models.CharField(max_length=100)
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.SET_NULL, null=True, blank=True, related_name="reviews"
    )
    rating = models.PositiveSmallIntegerField(default=5)
    comment = models.TextField()
    trip_label = models.CharField(max_length=80, blank=True)
    is_verified = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.customer_name} ({self.rating}/5)"


class ContactMessage(models.Model):
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    subject = models.CharField(max_length=160, blank=True)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} - {self.subject or 'Inquiry'}"
