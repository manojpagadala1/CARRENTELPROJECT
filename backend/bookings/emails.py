import logging
from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def send_booking_notifications(booking):
    """Send non-blocking email notifications on new booking requests."""
    subject_customer = f"Booking Request Received — {booking.reference_code} | TN Self Drives"
    body_customer = (
        f"Hello {booking.customer_name},\n\n"
        f"Thank you for submitting a self-drive booking request with TN Self Drives.\n\n"
        f"Reference: {booking.reference_code}\n"
        f"Vehicle: {booking.vehicle.name}\n"
        f"Pickup: {booking.pickup_date} at {booking.pickup_time} ({booking.pickup_location})\n"
        f"Return: {booking.return_date} at {booking.return_time} ({booking.dropoff_location})\n"
        f"Estimated Duration: {booking.estimated_days} day(s)\n"
        f"Estimated Amount: INR {booking.estimated_amount} (estimate subject to confirmation)\n\n"
        f"IMPORTANT: Your vehicle is NOT yet reserved. Our team will verify availability "
        f"and contact you to confirm your booking.\n\n"
        f"Contact us:\n"
        f"Ayyappa Society, Madhapur, Hyderabad, Telangana\n"
        f"Phone: 9515846153 / 7095035386\n\n"
        f"Drive • Explore • Enjoy\nTN Self Drives"
    )
    try:
        send_mail(
            subject_customer,
            body_customer,
            settings.DEFAULT_FROM_EMAIL,
            [booking.email],
            fail_silently=True,
        )
    except Exception as exc:
        logger.warning("Customer booking email failed for %s: %s", booking.reference_code, exc)

    admin_email = getattr(settings, "ADMIN_NOTIFICATION_EMAIL", "")
    if admin_email:
        subject_admin = f"New Booking Request: {booking.reference_code} ({booking.vehicle.name})"
        body_admin = (
            f"Customer: {booking.customer_name}\n"
            f"Mobile: {booking.mobile_number}\n"
            f"Email: {booking.email}\n"
            f"Vehicle: {booking.vehicle.name}\n"
            f"Pickup: {booking.pickup_date} {booking.pickup_time} - {booking.pickup_location}\n"
            f"Return: {booking.return_date} {booking.return_time} - {booking.dropoff_location}\n"
            f"Days: {booking.estimated_days} | Est. Amount: INR {booking.estimated_amount}\n"
            f"Notes: {booking.additional_requirements or 'None'}\n"
        )
        try:
            send_mail(
                subject_admin,
                body_admin,
                settings.DEFAULT_FROM_EMAIL,
                [admin_email],
                fail_silently=True,
            )
        except Exception as exc:
            logger.warning("Admin booking email failed for %s: %s", booking.reference_code, exc)
