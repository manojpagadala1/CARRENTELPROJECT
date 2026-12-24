from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .emails import send_booking_notifications
from .models import Booking
from .serializers import BookingSerializer, BookingStatusUpdateSerializer


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    queryset = Booking.objects.select_related("vehicle").all()
    filterset_fields = ["status", "vehicle"]
    search_fields = ["reference_code", "customer_name", "mobile_number", "email", "vehicle__name"]
    ordering_fields = ["created_at", "pickup_date", "estimated_amount", "status"]

    def get_permissions(self):
        if self.action in ("create", "lookup"):
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def perform_create(self, serializer):
        booking = serializer.save()
        send_booking_notifications(booking)

    @action(detail=True, methods=["patch"], permission_classes=[permissions.IsAdminUser])
    def update_status(self, request, pk=None):
        booking = self.get_object()
        ser = BookingStatusUpdateSerializer(booking, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(BookingSerializer(booking).data)

    @action(detail=False, methods=["get"], permission_classes=[permissions.AllowAny])
    def lookup(self, request):
        ref = request.query_params.get("ref", "").strip().upper()
        mobile = request.query_params.get("mobile", "").strip()
        if not ref or not mobile:
            return Response(
                {"detail": "Both reference code (ref) and mobile number (mobile) are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        clean_mobile = "".join(ch for ch in mobile if ch.isdigit())[-10:]
        booking = Booking.objects.select_related("vehicle").filter(reference_code=ref).first()
        if not booking:
            return Response({"detail": "Booking request not found."}, status=status.HTTP_404_NOT_FOUND)
        stored_mobile = "".join(ch for ch in booking.mobile_number if ch.isdigit())[-10:]
        if clean_mobile != stored_mobile:
            return Response({"detail": "Booking request not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(
            {
                "reference_code": booking.reference_code,
                "vehicle_name": booking.vehicle.name,
                "pickup_date": booking.pickup_date,
                "pickup_time": booking.pickup_time,
                "return_date": booking.return_date,
                "return_time": booking.return_time,
                "estimated_days": booking.estimated_days,
                "estimated_amount": str(booking.estimated_amount),
                "is_sample_estimate": booking.is_sample_estimate,
                "status": booking.status,
                "created_at": booking.created_at,
            }
        )
