from rest_framework import serializers
from .models import Category, Brand, Product, ProductImage, ProductVariant

class SubCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description')

class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubCategorySerializer(many=True, read_only=True)
    
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'image', 'description', 'parent', 'subcategories')

class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = '__all__'

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'alt_text')

class ProductVariantSerializer(serializers.ModelSerializer):
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = ProductVariant
        fields = ('id', 'color', 'size', 'sku', 'price_override', 'stock', 'final_price')

class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', default='', read_only=True)
    
    class Meta:
        model = Product
        fields = (
            'id', 'title', 'slug', 'brand', 'brand_name', 'category', 'category_name',
            'description', 'base_price', 'current_price', 'image', 'stock',
            'ratings_average', 'ratings_count', 'is_featured', 'is_trending',
            'images', 'variants', 'created_at', 'updated_at'
        )
        read_only_fields = ('slug', 'ratings_average', 'ratings_count', 'created_at', 'updated_at')
        extra_kwargs = {
            'image': {'required': False},  # Allow PATCH without re-uploading image
        }
