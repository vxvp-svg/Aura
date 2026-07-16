from rest_framework import serializers
from .models import Coupon, CartItem, Order, OrderItem, PaymentDetail
from products.serializers import ProductSerializer, ProductVariantSerializer
from authentication.serializers import AddressSerializer

class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = ('id', 'code', 'discount_percentage', 'discount_amount', 'is_active', 'valid_from', 'valid_to')

class CartItemSerializer(serializers.ModelSerializer):
    product_details = ProductSerializer(source='product', read_only=True)
    variant_details = ProductVariantSerializer(source='variant', read_only=True)
    item_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_details', 'variant', 'variant_details', 'quantity', 'item_total')

    def validate(self, data):
        product = data.get('product') or (self.instance.product if self.instance else None)
        variant = data.get('variant') or (self.instance.variant if self.instance else None)
        quantity = data.get('quantity', 1)
        
        # Check stock requirements
        if variant:
            if variant.stock < quantity:
                raise serializers.ValidationError(f"Only {variant.stock} items of this variant are in stock.")
        else:
            if product.stock < quantity:
                raise serializers.ValidationError(f"Only {product.stock} items are in stock.")
        return data

class OrderItemSerializer(serializers.ModelSerializer):
    product_details = ProductSerializer(source='product', read_only=True)
    product_title = serializers.CharField(source='product.title', read_only=True)
    product_image = serializers.ImageField(source='product.image', read_only=True)
    color = serializers.CharField(source='variant.color', read_only=True, default='')
    size = serializers.CharField(source='variant.size', read_only=True, default='')

    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_details', 'product_title', 'product_image', 'variant', 'color', 'size', 'quantity', 'price')

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    shipping_address_details = AddressSerializer(source='shipping_address', read_only=True)
    billing_address_details = AddressSerializer(source='billing_address', read_only=True)
    coupon_code = serializers.CharField(source='coupon.code', read_only=True, default='')

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'shipping_address', 'shipping_address_details',
            'billing_address', 'billing_address_details', 'coupon', 'coupon_code',
            'subtotal', 'discount', 'tax', 'shipping_cost', 'total',
            'status', 'payment_method', 'items', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'order_number', 'status', 'created_at', 'updated_at')

class PaymentDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentDetail
        fields = '__all__'
