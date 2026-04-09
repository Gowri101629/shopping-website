from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.healthcheck, name="healthcheck"),
    path("catalog/", views.catalog_meta, name="catalog-meta"),
    path("auth/register/", views.register_account, name="register-account"),
    path("auth/signin/", views.sign_in_account, name="sign-in-account"),
    path("auth/signout/", views.sign_out_account, name="sign-out-account"),
    path("account/", views.account_profile, name="account-profile"),
    path("cart/", views.cart_detail, name="cart-detail"),
    path("cart/add/", views.cart_add, name="cart-add"),
    path("cart/set/", views.cart_set, name="cart-set"),
    path("cart/remove/", views.cart_remove, name="cart-remove"),
    path("orders/create/", views.create_order, name="create-order"),
    path("products/", views.product_list, name="product-list"),
    path("products/<int:product_id>/reviews/", views.create_review, name="create-review"),
    path("products/<int:product_id>/", views.product_detail, name="product-detail"),
]
