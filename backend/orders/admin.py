from django.contrib import admin
from .models import Coupon, CartItem, Order, OrderItem, PaymentDetail

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0

class PaymentDetailInline(admin.StackedInline):
    model = PaymentDetail
    extra = 0

class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'user', 'total', 'status', 'payment_method', 'created_at']
    list_filter = ['status', 'payment_method', 'created_at']
    search_fields = ['order_number', 'user__email']
    inlines = [OrderItemInline, PaymentDetailInline]

admin.site.register(Coupon)
admin.site.register(CartItem)
admin.site.register(Order, OrderAdmin)
admin.site.register(OrderItem)
admin.site.register(PaymentDetail)
