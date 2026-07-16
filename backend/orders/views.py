from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Coupon, CartItem, Order, OrderItem, PaymentDetail
from .serializers import CouponSerializer, CartItemSerializer, OrderSerializer
from products.models import Product, ProductVariant, InventoryLog
from authentication.models import Address
import decimal

class CartItemViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        product = serializer.validated_data['product']
        variant = serializer.validated_data.get('variant')
        quantity = serializer.validated_data.get('quantity', 1)
        
        # Check if item with same variant already in cart
        existing_item = CartItem.objects.filter(
            user=self.request.user,
            product=product,
            variant=variant
        ).first()
        
        if existing_item:
            existing_item.quantity += quantity
            existing_item.save()
            # In DRF Viewsets, we override response returning if needed, otherwise this works.
            # Simple workaround: update serializer instance
            serializer.instance = existing_item
        else:
            serializer.save(user=self.request.user)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.all()
        return Order.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        user = request.user
        cart_items = CartItem.objects.filter(user=user)
        if not cart_items.exists():
            return Response({'error': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Fraud Detection Hook
        from recommendation.recommendation_ai import detect_order_fraud
        if detect_order_fraud(user, request):
            return Response({
                'error': 'This transaction has been flagged by our AI security engine. Please contact support.'
            }, status=status.HTTP_403_FORBIDDEN)

        shipping_address_id = request.data.get('shipping_address')
        billing_address_id = request.data.get('billing_address')
        coupon_id = request.data.get('coupon')
        payment_method = request.data.get('payment_method', 'COD')

        try:
            shipping_address = Address.objects.get(id=shipping_address_id, user=user)
            billing_address = Address.objects.get(id=billing_address_id, user=user)
        except Address.DoesNotExist:
            return Response({'error': 'Invalid shipping or billing address.'}, status=status.HTTP_400_BAD_REQUEST)

        # Calculate values
        subtotal = decimal.Decimal('0.00')
        for item in cart_items:
            price = item.variant.final_price if item.variant else item.product.current_price
            subtotal += price * item.quantity

        discount = decimal.Decimal('0.00')
        coupon = None
        if coupon_id:
            try:
                coupon = Coupon.objects.get(id=coupon_id, is_active=True, valid_from__lte=timezone.now(), valid_to__gte=timezone.now())
                if coupon.discount_percentage > 0:
                    discount = (subtotal * decimal.Decimal(coupon.discount_percentage)) / decimal.Decimal(100)
                else:
                    discount = coupon.discount_amount
            except Coupon.DoesNotExist:
                return Response({'error': 'Invalid or expired coupon.'}, status=status.HTTP_400_BAD_REQUEST)

        tax = (subtotal - discount) * decimal.Decimal('0.08') # Flat 8% tax rate
        shipping_cost = decimal.Decimal('10.00') if subtotal < 100 else decimal.Decimal('0.00') # Free shipping over $100
        total = subtotal - discount + tax + shipping_cost

        # Create Order
        order = Order.objects.create(
            user=user,
            shipping_address=shipping_address,
            billing_address=billing_address,
            coupon=coupon,
            subtotal=subtotal,
            discount=discount,
            tax=tax,
            shipping_cost=shipping_cost,
            total=total,
            payment_method=payment_method,
            status='PENDING'
        )

        # Save order items and reduce stock
        for item in cart_items:
            price = item.variant.final_price if item.variant else item.product.current_price
            OrderItem.objects.create(
                order=order,
                product=item.product,
                variant=item.variant,
                quantity=item.quantity,
                price=price
            )
            
            # Reduce inventory and log it
            InventoryLog.objects.create(
                product=item.product,
                variant=item.variant,
                change_qty=-int(item.quantity),
                reason='SALE',
                notes=f"Order {order.order_number}"
            )

        # Clear cart
        cart_items.delete()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel_order(self, request, pk=None):
        order = self.get_object()
        if order.status in ['SHIPPED', 'DELIVERED', 'CANCELLED']:
            return Response({'error': 'Cannot cancel order once it has been shipped or delivered.'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Restore stock logs
        for item in order.items.all():
            InventoryLog.objects.create(
                product=item.product,
                variant=item.variant,
                change_qty=int(item.quantity),
                reason='RETURN',
                notes=f"Cancelled Order {order.order_number}"
            )

        order.status = 'CANCELLED'
        order.save()
        return Response({'message': 'Order cancelled successfully.', 'status': order.status})

    @action(detail=True, methods=['post'], url_path='pay')
    def process_mock_payment(self, request, pk=None):
        order = self.get_object()
        transaction_id = request.data.get('transaction_id', f"TXN-{timezone.now().timestamp()}")
        provider = request.data.get('provider', order.payment_method)
        success = request.data.get('success', True)
        
        status_value = 'SUCCESS' if success else 'FAILED'
        
        # Payment details logging
        PaymentDetail.objects.create(
            order=order,
            provider=provider,
            transaction_id=transaction_id,
            amount=order.total,
            status=status_value,
            raw_response=f"{{'provider': '{provider}', 'success': {success}}}"
        )

        if success:
            order.status = 'PAID'
            order.save()
            return Response({'message': 'Payment successful. Order processed.', 'status': order.status})
        else:
            return Response({'error': 'Payment failed.'}, status=status.HTTP_400_BAD_REQUEST)

class ValidateCouponView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        code = request.query_params.get('code')
        if not code:
            return Response({'error': 'Coupon code parameter is required.'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            coupon = Coupon.objects.get(code=code, is_active=True, valid_from__lte=timezone.now(), valid_to__gte=timezone.now())
            serializer = CouponSerializer(coupon)
            return Response(serializer.data)
        except Coupon.DoesNotExist:
            return Response({'error': 'Coupon code is invalid or has expired.'}, status=status.HTTP_404_NOT_FOUND)
