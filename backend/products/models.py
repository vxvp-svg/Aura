from django.db import models
from django.utils.text import slugify

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, blank=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='subcategories')
    image = models.ImageField(upload_to='categories/', blank=True, null=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = "categories"
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name

class Brand(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, blank=True)
    logo = models.ImageField(upload_to='brands/', blank=True, null=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name

class Product(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, blank=True)
    brand = models.ForeignKey(Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    description = models.TextField()
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    current_price = models.DecimalField(max_digits=10, decimal_places=2) # Could be discounted
    image = models.ImageField(upload_to='products/')
    stock = models.IntegerField(default=0)
    ratings_average = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    ratings_count = models.IntegerField(default=0)
    is_featured = models.BooleanField(default=False)
    is_trending = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title

class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='products/gallery/')
    alt_text = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return f"Image for {self.product.title}"

class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    color = models.CharField(max_length=50, blank=True, null=True) # e.g. Black, White
    size = models.CharField(max_length=50, blank=True, null=True)  # e.g. S, M, L, XL
    sku = models.CharField(max_length=100, unique=True)
    price_override = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True) # price if variant changes cost
    stock = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.product.title} - Color: {self.color}, Size: {self.size}"

    @property
    def final_price(self):
        return self.price_override if self.price_override is not None else self.product.current_price

class InventoryLog(models.Model):
    REASON_CHOICES = (
        ('RESTOCK', 'Restock'),
        ('SALE', 'Sale'),
        ('RETURN', 'Customer Return'),
        ('ADJUSTMENT', 'Manual Adjustment'),
    )
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='inventory_logs')
    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE, null=True, blank=True, related_name='inventory_logs')
    change_qty = models.IntegerField() # Negative for sales, positive for restocks
    reason = models.CharField(max_length=20, choices=REASON_CHOICES)
    notes = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        item = self.variant if self.variant else self.product
        return f"{item} | {self.change_qty} ({self.reason})"

    def save(self, *args, **kwargs):
        # Update actual stock on product or variant
        super().save(*args, **kwargs)
        if self.variant:
            self.variant.stock += self.change_qty
            self.variant.save()
            # Also aggregate to main product stock
            self.product.stock = sum(v.stock for v in self.product.variants.all())
            self.product.save()
        else:
            self.product.stock += self.change_qty
            self.product.save()
