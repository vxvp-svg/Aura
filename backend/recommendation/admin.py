from django.contrib import admin
from .models import UserInteraction, ProductSimilarity, Wishlist

admin.site.register(UserInteraction)
admin.site.register(ProductSimilarity)
admin.site.register(Wishlist)
