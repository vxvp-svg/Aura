from rest_framework import serializers
from .models import UserInteraction, Wishlist
from products.serializers import ProductSerializer

class UserInteractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserInteraction
        fields = ('id', 'user', 'product', 'interaction_type', 'timestamp')

class WishlistSerializer(serializers.ModelSerializer):
    product_details = ProductSerializer(source='product', read_only=True)

    class Meta:
        model = Wishlist
        fields = ('id', 'user', 'product', 'product_details', 'added_at')
        read_only_fields = ('id', 'user')

    def create(self, validated_data):
        user = self.context['request'].user
        return Wishlist.objects.create(user=user, **validated_data)
