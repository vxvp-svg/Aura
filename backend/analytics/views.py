from rest_framework import permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from products.models import Product
from orders.models import Order, OrderItem
from django.db import models
from django.db.models import Sum, Count, Avg, F
from recommendation.recommendation_ai import forecast_sales_analytics, predict_inventory_requirements

User = get_user_model()

class IsAdminOrCustomAdmin(permissions.BasePermission):
    """Allow access to Django staff users OR users with user_type='ADMIN'."""
    def has_permission(self, request, view):
        return (
            request.user and request.user.is_authenticated and
            (request.user.is_staff or getattr(request.user, 'user_type', '') == 'ADMIN')
        )

class AdminAnalyticsDashboardView(APIView):
    permission_classes = [IsAdminOrCustomAdmin]

    def get(self, request):
        # 1. Total Metrics
        total_revenue = Order.objects.filter(status='PAID').aggregate(Sum('total'))['total__sum'] or 0.0
        total_orders = Order.objects.count()
        total_customers = User.objects.filter(user_type='CUSTOMER').count()
        low_stock_count = Product.objects.filter(stock__lte=15).count()

        # 2. AI Sales Forecasting
        sales_data = forecast_sales_analytics()
        
        # 3. AI Inventory Forecasting
        inventory_data = predict_inventory_requirements()
        
        # 4. Top Selling Products
        top_items = OrderItem.objects.values(
            'product__id', 'product__title', 'product__current_price'
        ).annotate(
            total_sold=Sum('quantity'),
            total_revenue=Sum(F('quantity') * F('price'))
        ).order_by('-total_sold')[:5]

        # 5. Order Status Distribution
        status_dist = Order.objects.values('status').annotate(count=Count('id'))
        status_data = {item['status']: item['count'] for item in status_dist}

        # 6. Customer purchase ratios
        purchasing_users = Order.objects.values('user').distinct().count()
        total_users = User.objects.count()
        retention_ratio = round((purchasing_users / total_users) * 100, 2) if total_users > 0 else 0.0

        return Response({
            'overview': {
                'total_revenue': float(total_revenue),
                'total_orders': total_orders,
                'total_customers': total_customers,
                'low_stock_count': low_stock_count,
                'retention_ratio': retention_ratio
            },
            'sales_forecast': sales_data,
            'inventory_prediction': inventory_data[:10], # limit dashboard view
            'top_products': list(top_items),
            'order_status_distribution': status_data
        })
