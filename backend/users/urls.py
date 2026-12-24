from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import AdminDashboardStatsView, AdminTokenObtainPairView, MeView

urlpatterns = [
    path("login/", AdminTokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("stats/", AdminDashboardStatsView.as_view(), name="admin-stats"),
]
