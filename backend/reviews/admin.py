from django.contrib import admin
from .models import Review

class ReviewAdmin(admin.ModelAdmin):
    list_display = ['product', 'user', 'rating', 'sentiment_score', 'positive_percentage', 'is_approved', 'created_at']
    list_filter = ['rating', 'is_approved']
    search_fields = ['product__title', 'comment', 'user__email']

admin.site.register(Review, ReviewAdmin)
