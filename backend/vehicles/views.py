from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import ContactMessage, CustomerReview, PromoBanner, Vehicle
from .serializers import (
    ContactMessageSerializer,
    CustomerReviewSerializer,
    PromoBannerSerializer,
    VehicleSerializer,
)


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    filterset_fields = ["category", "transmission", "fuel_type", "availability_status", "is_featured"]
    search_fields = ["name", "brand", "category", "description"]
    ordering_fields = ["daily_price", "display_order", "name", "seating_capacity"]

    def get_queryset(self):
        qs = Vehicle.objects.all()
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            qs = qs.filter(is_active=True)
        return qs

    def get_object(self):
        # Support lookup by numeric ID or slug for admin convenience
        lookup_value = self.kwargs.get(self.lookup_field)
        qs = self.filter_queryset(self.get_queryset())
        if lookup_value and str(lookup_value).isdigit():
            obj = qs.filter(pk=int(lookup_value)).first()
            if obj:
                self.check_object_permissions(self.request, obj)
                return obj
        return super().get_object()


class PromoBannerViewSet(viewsets.ModelViewSet):
    serializer_class = PromoBannerSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = PromoBanner.objects.all()
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            now = timezone.now()
            qs = qs.filter(is_active=True)
            active_ids = [
                b.id
                for b in qs
                if (b.starts_at is None or b.starts_at <= now)
                and (b.ends_at is None or b.ends_at >= now)
            ]
            qs = PromoBanner.objects.filter(id__in=active_ids)
        return qs

    @action(detail=False, methods=["get"], permission_classes=[permissions.AllowAny])
    def active(self, request):
        now = timezone.now()
        banner = None
        for b in PromoBanner.objects.filter(is_active=True).order_by("-updated_at"):
            if (b.starts_at is None or b.starts_at <= now) and (
                b.ends_at is None or b.ends_at >= now
            ):
                banner = b
                break
        if not banner:
            return Response(status=status.HTTP_204_NO_CONTENT)
        return Response(PromoBannerSerializer(banner).data)


class CustomerReviewViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerReviewSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = CustomerReview.objects.select_related("vehicle").all()
        user = self.request.user
        if not (user and user.is_authenticated and user.is_staff):
            qs = qs.filter(is_published=True)
        return qs


class ContactMessageViewSet(viewsets.ModelViewSet):
    serializer_class = ContactMessageSerializer
    queryset = ContactMessage.objects.all()

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    @action(detail=True, methods=["patch"], permission_classes=[permissions.IsAdminUser])
    def mark_read(self, request, pk=None):
        msg = self.get_object()
        msg.is_read = bool(request.data.get("is_read", True))
        msg.save(update_fields=["is_read"])
        return Response(self.get_serializer(msg).data)
