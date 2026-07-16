from django.db import models
from django.db.models import Avg
from django.conf import settings
from products.models import Product

class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveIntegerField() # 1 to 5
    comment = models.TextField()
    
    # AI Sentiment analysis properties
    sentiment_score = models.DecimalField(max_digits=5, decimal_places=4, default=0.0000) # -1.0000 to +1.0000
    positive_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00) # 0 to 100
    negative_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00) # 0 to 100
    
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('product', 'user')

    def __str__(self):
        return f"{self.user.email} - {self.product.title} ({self.rating}/5)"

    def save(self, *args, **kwargs):
        # Run AI review sentiment analysis automatically before saving
        from recommendation.recommendation_ai import analyze_review_sentiment
        analysis = analyze_review_sentiment(self.comment)
        self.sentiment_score = analysis['sentiment_score']
        self.positive_percentage = analysis['positive_percentage']
        self.negative_percentage = analysis['negative_percentage']

        super().save(*args, **kwargs)
        
        # Update ratings aggregate on product
        reviews = self.product.reviews.filter(is_approved=True)
        if reviews.exists():
            avg_rating = reviews.aggregate(Avg('rating'))['rating__avg']
            count_rating = reviews.count()
            self.product.ratings_average = round(avg_rating, 2)
            self.product.ratings_count = count_rating
            self.product.save()
