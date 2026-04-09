from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "brand", "category", "price", "rating", "featured")
    list_filter = ("category", "featured", "brand")
    search_fields = ("name", "brand", "description")
