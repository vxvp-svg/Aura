from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    LoginView,
    VerifyOTPView,
    ResendOTPView,
    ForgotPasswordView,
    ResetPasswordConfirmView,
    UserProfileView,
    AddressViewSet,
    NotificationViewSet,
    SupportTicketViewSet
)

router = DefaultRouter()
router.register('addresses', AddressViewSet, basename='address')
router.register('notifications', NotificationViewSet, basename='notification')
router.register('tickets', SupportTicketViewSet, basename='ticket')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('verify-email/', VerifyOTPView.as_view(), name='verify_email'),
    path('resend-otp/', ResendOTPView.as_view(), name='resend_otp'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('reset-password/', ResetPasswordConfirmView.as_view(), name='reset_password_confirm'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('', include(router.urls)),
]
