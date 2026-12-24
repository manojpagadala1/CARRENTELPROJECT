from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

from bookings.models import Booking
from vehicles.models import ContactMessage, CustomerReview, PromoBanner, Vehicle


class AdminTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        if not self.user.is_staff:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Admin privileges required.")
        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "email": self.user.email,
            "is_staff": self.user.is_staff,
        }
        return data


class AdminTokenObtainPairView(TokenObtainPairView):
    serializer_class = AdminTokenObtainPairSerializer


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "id": request.user.id,
                "username": request.user.username,
                "email": request.user.email,
                "is_staff": request.user.is_staff,
            }
        )


class AdminDashboardStatsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        return Response(
            {
                "total_vehicles": Vehicle.objects.count(),
                "available_vehicles": Vehicle.objects.filter(
                    is_active=True, availability_status="available"
                ).count(),
                "total_bookings": Booking.objects.count(),
                "pending_bookings": Booking.objects.filter(status="pending").count(),
                "confirmed_bookings": Booking.objects.filter(status="confirmed").count(),
                "completed_bookings": Booking.objects.filter(status="completed").count(),
                "unread_messages": ContactMessage.objects.filter(is_read=False).count(),
                "active_banners": PromoBanner.objects.filter(is_active=True).count(),
                "published_reviews": CustomerReview.objects.filter(is_published=True).count(),
            },
            status=status.HTTP_200_OK,
        )
