from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CartItemViewSet, OrderViewSet, ValidateCouponView

router = DefaultRouter()
router.register('cart', CartItemViewSet, basename='cart')
router.register('checkout', OrderViewSet, basename='order')

urlpatterns = [
    path('coupons/validate/', ValidateCouponView.as_view(), name='validate_coupon'),
    path('', include(router.urls)),
]
