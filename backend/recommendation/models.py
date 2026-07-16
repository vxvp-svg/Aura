from django.db import models
from django.conf import settings
from products.models import Product

class UserInteraction(models.Model):
    INTERACTION_CHOICES = (
        ('VIEW', 'View'),
        ('CART', 'Add to Cart'),
        ('WISHLIST', 'Add to Wishlist'),
        ('PURCHASE', 'Purchase'),
    )
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='interactions')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    interaction_type = models.CharField(max_length=15, choices=INTERACTION_CHOICES)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        username = self.user.email if self.user else "Anonymous"
        return f"{username} - {self.product.title} ({self.interaction_type})"

class ProductSimilarity(models.Model):
    product_a = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='similarities_from')
    product_b = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='similarities_to')
    score = models.DecimalField(max_digits=5, decimal_places=4) # similarity score (0 to 1)

    class Meta:
        unique_together = ('product_a', 'product_b')
        verbose_name_plural = "product similarities"

    def __str__(self):
        return f"{self.product_a.title} <-> {self.product_b.title} ({self.score})"

class Wishlist(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='wishlist')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'product')

    def __str__(self):
        return f"{self.user.email} - Wishlist: {self.product.title}"
