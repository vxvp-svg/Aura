from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Category, Brand, Product, ProductImage, ProductVariant
from .serializers import CategorySerializer, BrandSerializer, ProductSerializer
import os

class IsAdminOrReadOnly(permissions.BasePermission):
    """Allow write access to Django staff users OR users with user_type='ADMIN'."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return (
            request.user and request.user.is_authenticated and
            (request.user.is_staff or getattr(request.user, 'user_type', '') == 'ADMIN')
        )

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(parent=None)
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'

class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'
    filterset_fields = ['category__slug', 'brand__slug', 'is_featured', 'is_trending']
    search_fields = ['title', 'description', 'brand__name', 'category__name']
    ordering_fields = ['current_price', 'ratings_average', 'created_at']

    def get_queryset(self):
        queryset = super().get_queryset()
        params = self.request.query_params

        min_price = params.get('min_price')
        max_price = params.get('max_price')
        category_slug = params.get('category')
        brand_slug = params.get('brand')
        in_stock = params.get('in_stock')
        trending = params.get('trending')
        featured = params.get('featured')
        min_rating = params.get('min_rating')
        search = params.get('search')
        size = params.get('size')
        color = params.get('color')

        if min_price:
            queryset = queryset.filter(current_price__gte=min_price)
        if max_price:
            queryset = queryset.filter(current_price__lte=max_price)
        if category_slug:
            queryset = queryset.filter(
                Q(category__slug=category_slug) | Q(category__parent__slug=category_slug)
            )
        if brand_slug:
            queryset = queryset.filter(brand__slug=brand_slug)
        if in_stock and in_stock.lower() in ('1', 'true'):
            queryset = queryset.filter(stock__gt=0)
        if trending and trending.lower() in ('1', 'true'):
            queryset = queryset.filter(is_trending=True)
        if featured and featured.lower() in ('1', 'true'):
            queryset = queryset.filter(is_featured=True)
        if size:
            queryset = queryset.filter(variants__size__iexact=size).distinct()
        if color:
            queryset = queryset.filter(variants__color__iexact=color).distinct()
        if min_rating:
            try:
                queryset = queryset.filter(ratings_average__gte=float(min_rating))
            except (ValueError, TypeError):
                pass
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(brand__name__icontains=search) |
                Q(category__name__icontains=search)
            )
        return queryset

    @action(detail=False, methods=['get'], url_path='search')
    def semantic_search(self, request):
        query = request.query_params.get('q', '')
        if not query:
            return Response({'results': []})
        
        # Import the AI semantic search utility
        from recommendation.recommendation_ai import semantic_product_search
        results = semantic_product_search(query)
        
        page = self.paginate_queryset(results)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
            
        serializer = self.get_serializer(results, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='autocomplete')
    def autocomplete(self, request):
        query = request.query_params.get('q', '')
        if not query or len(query) < 2:
            return Response({'suggestions': []})

        # Match prefix or words
        products = Product.objects.filter(
            Q(title__icontains=query) | Q(category__name__icontains=query)
        )[:5]
        
        suggestions = []
        for p in products:
            suggestions.append({
                'id': p.id,
                'title': p.title,
                'slug': p.slug,
                'category': p.category.name,
                'price': float(p.current_price),
                'thumbnail': request.build_absolute_uri(p.image.url) if p.image else None
            })
            
        return Response({'suggestions': suggestions})

    @action(detail=False, methods=['post'], url_path='image-search')
    def image_search(self, request):
        image_file = request.FILES.get('image')
        if not image_file:
            return Response({'error': 'No image provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Save search image temporarily
        temp_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'media', 'temp_search')
        os.makedirs(temp_dir, exist_ok=True)
        temp_path = os.path.join(temp_dir, image_file.name)
        
        with open(temp_path, 'wb+') as destination:
            for chunk in image_file.chunks():
                destination.write(chunk)
                
        # Call the Image Search AI utility
        from recommendation.recommendation_ai import find_visually_similar_products
        matched_products = find_visually_similar_products(temp_path)
        
        # Clean up temp file
        try:
            os.remove(temp_path)
        except Exception:
            pass

        serializer = self.get_serializer(matched_products, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='price-forecast')
    def price_forecast(self, request, slug=None):
        product = self.get_object()
        
        # Call price forecast AI engine
        from recommendation.recommendation_ai import predict_product_price
        forecast = predict_product_price(product)
        return Response(forecast)
