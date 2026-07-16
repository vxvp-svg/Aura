from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Review
from .serializers import ReviewSerializer
from products.models import Product
import django_filters.rest_framework

class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [django_filters.rest_framework.DjangoFilterBackend]
    filterset_fields = ['product', 'rating']

    def get_queryset(self):
        return Review.objects.filter(is_approved=True)

    @action(detail=False, methods=['get'], url_path='sentiment-analytics')
    def sentiment_analytics(self, request):
        product_id = request.query_params.get('product_id')
        if not product_id:
            return Response({'error': 'product_id query parameter is required.'}, status=status.HTTP_400_BAD_REQUEST)
        
        reviews = Review.objects.filter(product_id=product_id, is_approved=True)
        if not reviews.exists():
            return Response({
                'total_reviews': 0,
                'average_sentiment': 0.0,
                'positive_ratio': 0.0,
                'negative_ratio': 0.0,
                'neutral_ratio': 0.0
            })
            
        total = reviews.count()
        positive_count = reviews.filter(sentiment_score__gt=0.05).count()
        negative_count = reviews.filter(sentiment_score__lt=-0.05).count()
        neutral_count = total - (positive_count + negative_count)

        scores = [float(r.sentiment_score) for r in reviews]
        avg_sentiment = sum(scores) / len(scores)
        
        return Response({
            'total_reviews': total,
            'average_sentiment': round(avg_sentiment, 4),
            'positive_ratio': round((positive_count / total) * 100, 2),
            'negative_ratio': round((negative_count / total) * 100, 2),
            'neutral_ratio': round((neutral_count / total) * 100, 2)
        })
