from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WishlistViewSet, LogInteractionView, PersonalizedHomepageView

router = DefaultRouter()
router.register('wishlist', WishlistViewSet, basename='wishlist')

urlpatterns = [
    path('interact/', LogInteractionView.as_view(), name='log_interaction'),
    path('homepage/', PersonalizedHomepageView.as_view(), name='personalized_homepage'),
    path('', include(router.urls)),
]
