from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import UserInteraction, Wishlist
from .serializers import WishlistSerializer, UserInteractionSerializer
from products.models import Product
from products.serializers import ProductSerializer
from orders.models import CartItem
from .recommendation_ai import get_personalized_recommendations

class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)

    @action(detail=True, methods=['post'], url_path='move-to-cart')
    def move_to_cart(self, request, pk=None):
        wishlist_item = self.get_object()
        product = wishlist_item.product
        user = request.user
        
        # Check variant if provided
        variant_id = request.data.get('variant')
        
        # Move to cart
        cart_item, created = CartItem.objects.get_or_create(
            user=user,
            product=product,
            variant_id=variant_id
        )
        if not created:
            cart_item.quantity += 1
            cart_item.save()
            
        # Delete from wishlist
        wishlist_item.delete()
        
        return Response({'message': 'Item moved to cart successfully.'})

class LogInteractionView(APIView):
    permission_classes = [permissions.AllowAny] # Allow guest interactions

    def post(self, request):
        product_id = request.data.get('product')
        interaction_type = request.data.get('interaction_type', 'VIEW')
        
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)
            
        user = request.user if request.user.is_authenticated else None
        
        interaction = UserInteraction.objects.create(
            user=user,
            product=product,
            interaction_type=interaction_type
        )
        
        serializer = UserInteractionSerializer(interaction)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class PersonalizedHomepageView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        user = request.user if request.user.is_authenticated else None
        
        # 1. Recommended for You
        recs = get_personalized_recommendations(user, limit=6)
        rec_serializer = ProductSerializer(recs, many=True, context={'request': request})
        
        # 2. Trending Products
        trending = Product.objects.filter(is_trending=True)[:6]
        trend_serializer = ProductSerializer(trending, many=True, context={'request': request})
        
        # 3. Featured Products
        featured = Product.objects.filter(is_featured=True)[:6]
        feat_serializer = ProductSerializer(featured, many=True, context={'request': request})
        
        # 4. Recently Viewed
        recently_viewed = []
        if user:
            view_logs = UserInteraction.objects.filter(
                user=user, 
                interaction_type='VIEW'
            ).order_by('-timestamp')[:6]
            # De-duplicate while maintaining ordering
            seen = set()
            for log in view_logs:
                if log.product.id not in seen:
                    recently_viewed.append(log.product)
                    seen.add(log.product.id)
                    
        recent_serializer = ProductSerializer(recently_viewed, many=True, context={'request': request})

        return Response({
            'recommended_for_you': rec_serializer.data,
            'trending_products': trend_serializer.data,
            'featured_products': feat_serializer.data,
            'recently_viewed': recent_serializer.data
        })
