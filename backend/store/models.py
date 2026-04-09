from django.db import models


class Product(models.Model):
    name = models.CharField(max_length=180)
    brand = models.CharField(max_length=80)
    category = models.CharField(max_length=80)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2)
    rating = models.DecimalField(max_digits=3, decimal_places=1)
    review_count = models.PositiveIntegerField()
    badge = models.CharField(max_length=60, blank=True)
    delivery_info = models.CharField(max_length=120)
    stock = models.PositiveIntegerField(default=0)
    palette_start = models.CharField(max_length=7)
    palette_end = models.CharField(max_length=7)
    featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.name


class Shopper(models.Model):
    user_id = models.CharField(max_length=80, unique=True)
    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    password_hash = models.CharField(max_length=128)
    membership_plan = models.CharField(max_length=120, default="Prime shopping benefits")
    membership_renewal = models.CharField(max_length=120, default="Renews on 30 Apr 2026")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.email


class Address(models.Model):
    shopper = models.ForeignKey(Shopper, on_delete=models.CASCADE, related_name="addresses")
    label = models.CharField(max_length=40)
    name = models.CharField(max_length=120)
    line1 = models.CharField(max_length=180)
    line2 = models.CharField(max_length=180)
    phone = models.CharField(max_length=20)
    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ["id"]


class PaymentMethod(models.Model):
    shopper = models.ForeignKey(Shopper, on_delete=models.CASCADE, related_name="payment_methods")
    label = models.CharField(max_length=60)
    method_type = models.CharField(max_length=120)
    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ["id"]


class AuthToken(models.Model):
    shopper = models.ForeignKey(Shopper, on_delete=models.CASCADE, related_name="auth_tokens")
    token = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class CartItem(models.Model):
    shopper = models.ForeignKey(Shopper, on_delete=models.CASCADE, related_name="cart_items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="cart_items")
    quantity = models.PositiveIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("shopper", "product")
        ordering = ["id"]


class Order(models.Model):
    shopper = models.ForeignKey(Shopper, on_delete=models.CASCADE, related_name="orders")
    order_code = models.CharField(max_length=24, unique=True)
    status = models.CharField(max_length=120)
    delivery_estimate = models.CharField(max_length=120)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=120)
    ship_to = models.CharField(max_length=180)
    placed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-placed_at"]


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        related_name="ordered_items",
        blank=True,
        null=True,
    )
    product_name = models.CharField(max_length=180)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_info = models.CharField(max_length=120)
    category = models.CharField(max_length=80)
    palette_start = models.CharField(max_length=7)
    palette_end = models.CharField(max_length=7)

    class Meta:
        ordering = ["id"]


class Review(models.Model):
    shopper = models.ForeignKey(Shopper, on_delete=models.CASCADE, related_name="reviews")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="reviews")
    rating = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=180)
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
