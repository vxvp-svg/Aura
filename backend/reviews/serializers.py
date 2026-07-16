from rest_framework import serializers
from .models import Review

class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    product_title = serializers.CharField(source='product.title', read_only=True)
    
    class Meta:
        model = Review
        fields = (
            'id', 'product', 'product_title', 'user', 'username', 'rating',
            'comment', 'sentiment_score', 'positive_percentage', 'negative_percentage',
            'is_approved', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'user', 'sentiment_score', 'positive_percentage', 'negative_percentage')

    def create(self, validated_data):
        user = self.context['request'].user
        return Review.objects.create(user=user, **validated_data)
