import json
import re
import secrets
from datetime import timedelta
from decimal import Decimal
from math import ceil

from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import (
    Address,
    AuthToken,
    CartItem,
    Order,
    OrderItem,
    PaymentMethod,
    Product,
    Review,
    Shopper,
)

DEFAULT_PAGE_SIZE = 8
MIN_PAGE_SIZE = 4
MAX_PAGE_SIZE = 12
MEMBERSHIP_PERKS = ["Fast delivery", "Exclusive deals", "Prime Video access"]

CATEGORY_PROFILES = {
    "Audio": {
        "material": "Soft-touch polymer and acoustic mesh",
        "ideal_for": "music, work calls, and daily travel",
        "in_the_box": ["Main device", "Charging cable", "Quick start guide"],
    },
    "Computers": {
        "material": "Precision-milled alloy and premium ABS",
        "ideal_for": "desks, study setups, and office productivity",
        "in_the_box": ["Main device", "Connectivity adapter", "Setup guide"],
    },
    "Electronics": {
        "material": "Compact heat-resistant housing",
        "ideal_for": "smart entertainment and connected homes",
        "in_the_box": ["Main device", "Power accessory", "Quick start guide"],
    },
    "Home": {
        "material": "Soft-finish fabric and durable home-grade construction",
        "ideal_for": "comfort upgrades and everyday styling",
        "in_the_box": ["Main product", "Care card", "Gift-ready packaging"],
    },
    "Kitchen": {
        "material": "Food-safe stainless steel and insulated trim",
        "ideal_for": "daily cooking, prep, and serving",
        "in_the_box": ["Main appliance", "Accessory kit", "Recipe card"],
    },
    "Fitness": {
        "material": "Sweat-ready performance materials",
        "ideal_for": "strength work, mobility, and daily routines",
        "in_the_box": ["Main gear", "Support accessory", "Training guide"],
    },
    "Outdoors": {
        "material": "Weather-ready woven shell and reinforced panels",
        "ideal_for": "weekend trips, treks, and outdoor carry",
        "in_the_box": ["Main item", "Storage sleeve", "Care guide"],
    },
    "Beauty": {
        "material": "Salon-ready polymer body with comfort grip",
        "ideal_for": "daily styling and personal care",
        "in_the_box": ["Main device", "Accessory tool", "User guide"],
    },
    "Fashion": {
        "material": "Premium fabric blend with structured finishing",
        "ideal_for": "daily wear and travel styling",
        "in_the_box": ["Main item", "Protective packing", "Care guide"],
    },
    "Gaming": {
        "material": "Performance shell with low-latency tuned controls",
        "ideal_for": "competitive play and immersive sessions",
        "in_the_box": ["Main accessory", "Cable or dongle", "Starter guide"],
    },
}


def parse_body(request):
    try:
        return json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return {}


def get_positive_int(value, default):
    try:
        return max(int(value or default), 1)
    except (TypeError, ValueError):
        return default


def get_page_size(request):
    requested_size = get_positive_int(request.GET.get("page_size"), DEFAULT_PAGE_SIZE)
    return max(MIN_PAGE_SIZE, min(requested_size, MAX_PAGE_SIZE))


def generate_user_id(email):
    base = re.sub(r"[^a-z0-9]+", "", email.split("@")[0].lower()) or "shopper"
    candidate = base
    suffix = 1

    while Shopper.objects.filter(user_id=candidate).exists():
        suffix += 1
        candidate = f"{base}{suffix}"

    return candidate


def create_default_profile_records(shopper):
    if not shopper.addresses.exists():
        Address.objects.bulk_create(
            [
                Address(
                    shopper=shopper,
                    label="Home",
                    name=shopper.name,
                    line1="24 MG Road",
                    line2="Bengaluru, Karnataka 560001",
                    phone=shopper.phone,
                    is_default=True,
                ),
                Address(
                    shopper=shopper,
                    label="Office",
                    name=shopper.name,
                    line1="12 Business Bay",
                    line2="Bengaluru, Karnataka 560103",
                    phone=shopper.phone,
                    is_default=False,
                ),
            ]
        )

    if not shopper.payment_methods.exists():
        PaymentMethod.objects.bulk_create(
            [
                PaymentMethod(
                    shopper=shopper,
                    label="Saved card",
                    method_type="Visa ending in 4242",
                    is_default=True,
                ),
                PaymentMethod(
                    shopper=shopper,
                    label="UPI",
                    method_type="amazonpay@upi",
                    is_default=False,
                ),
            ]
        )


def create_auth_token(shopper):
    AuthToken.objects.filter(shopper=shopper).delete()
    return AuthToken.objects.create(shopper=shopper, token=secrets.token_hex(24))


def get_token_from_request(request):
    authorization = request.headers.get("Authorization", "")
    if authorization.startswith("Token "):
        return authorization.replace("Token ", "", 1).strip()
    return ""


def get_authenticated_shopper(request):
    token = get_token_from_request(request)
    if not token:
        return None

    auth_token = (
        AuthToken.objects.select_related("shopper")
        .filter(token=token)
        .first()
    )
    return auth_token.shopper if auth_token else None


def require_authenticated_shopper(request):
    shopper = get_authenticated_shopper(request)
    if not shopper:
        return None, JsonResponse({"error": "Authentication required."}, status=401)
    return shopper, None


def get_dynamic_review_summary(product):
    dynamic_reviews = list(product.reviews.all())
    if not dynamic_reviews:
        return float(product.rating), product.review_count

    total_reviews = product.review_count + len(dynamic_reviews)
    total_rating = Decimal(str(product.rating)) * Decimal(product.review_count)
    total_rating += sum(Decimal(review.rating) for review in dynamic_reviews)
    average_rating = (total_rating / Decimal(total_reviews)).quantize(Decimal("0.1"))
    return float(average_rating), total_reviews


def build_product_dimensions(product):
    width = 18 + ((product.id * 3) % 12)
    depth = 8 + ((product.id * 5) % 9)
    height = 4 + ((product.id * 2) % 8)
    weight = Decimal("0.5") + Decimal(product.id % 9) * Decimal("0.2")
    return {
        "size": f"{width} x {depth} x {height} cm",
        "weight": f"{weight.quantize(Decimal('0.1'))} kg",
    }


def build_product_profile(product):
    profile = CATEGORY_PROFILES.get(
        product.category,
        {
            "material": "Premium everyday-use materials",
            "ideal_for": "daily use",
            "in_the_box": ["Main item", "Quick start guide", "Support information"],
        },
    )
    dimensions = build_product_dimensions(product)
    seller_name = f"{product.brand} official store"
    savings = max(product.original_price - product.price, Decimal("0.00"))

    return {
        "feature_bullets": [
            f"Designed for {profile['ideal_for']} with a clean {product.brand} finish.",
            f"Made with {profile['material'].lower()} for dependable everyday use.",
            f"Backed by {product.review_count:,} shopper ratings and {product.delivery_info.lower()}.",
            f"Save Rs. {int(savings)} compared with the listed original price.",
        ],
        "technical_details": [
            {"label": "Brand", "value": product.brand},
            {"label": "Category", "value": product.category},
            {"label": "Material", "value": profile["material"]},
            {"label": "Model style", "value": f"{product.brand} {product.name.split()[0]} Series"},
            {"label": "Dimensions", "value": dimensions["size"]},
            {"label": "Weight", "value": dimensions["weight"]},
            {"label": "Warranty", "value": "1 year limited manufacturer warranty"},
            {"label": "In the box", "value": ", ".join(profile["in_the_box"])},
        ],
        "fulfilment_details": [
            {"label": "Seller", "value": seller_name},
            {"label": "Dispatch", "value": product.delivery_info},
            {"label": "Returns", "value": "7-day replacement available"},
            {"label": "Support", "value": "Phone, chat, and email support included"},
        ],
        "purchase_notes": [
            "Cash on delivery may be available for eligible pin codes.",
            "Secure payment options include cards, UPI, and net banking.",
            "Packaging may vary slightly based on stock batch and delivery zone.",
        ],
    }


def serialize_review(review):
    return {
        "id": review.id,
        "author": review.shopper.name,
        "rating": review.rating,
        "title": review.title,
        "comment": review.comment,
        "createdAt": timezone.localtime(review.created_at).strftime("%d %b %Y, %I:%M %p"),
    }


def serialize_product(product, include_reviews=False):
    rating = float(product.rating)
    review_count = product.review_count

    if include_reviews:
        rating, review_count = get_dynamic_review_summary(product)

    profile = build_product_profile(product)

    payload = {
        "id": product.id,
        "name": product.name,
        "brand": product.brand,
        "category": product.category,
        "description": product.description,
        "price": float(product.price),
        "original_price": float(product.original_price),
        "rating": rating,
        "review_count": review_count,
        "badge": product.badge,
        "delivery_info": product.delivery_info,
        "stock": product.stock,
        "palette_start": product.palette_start,
        "palette_end": product.palette_end,
        "featured": product.featured,
        "highlights": [
            f"{product.badge or 'Popular pick'} in {product.category}",
            product.delivery_info,
            f"{product.stock} units ready to ship",
        ],
        "offers": [
            "10% instant discount with selected bank cards",
            "No-cost EMI available on eligible orders",
            "Free delivery and easy returns on select pin codes",
        ],
        "specifications": profile["technical_details"][:6],
        "feature_bullets": profile["feature_bullets"],
        "technical_details": profile["technical_details"],
        "fulfilment_details": profile["fulfilment_details"],
        "purchase_notes": profile["purchase_notes"],
    }

    if include_reviews:
        payload["reviews"] = [
            serialize_review(review)
            for review in product.reviews.select_related("shopper").all()
        ]

    return payload


def serialize_cart_item(cart_item):
    payload = serialize_product(cart_item.product)
    payload["quantity"] = cart_item.quantity
    return payload


def serialize_order(order):
    return {
        "id": order.order_code,
        "placedAt": timezone.localtime(order.placed_at).strftime("%d %b %Y, %I:%M %p"),
        "status": order.status,
        "deliveryEstimate": order.delivery_estimate,
        "total": float(order.total),
        "paymentMethod": order.payment_method,
        "shipTo": order.ship_to,
        "items": [
            {
                "id": item.product_id or item.id,
                "name": item.product_name,
                "quantity": item.quantity,
                "price": float(item.unit_price),
                "delivery_info": item.delivery_info,
                "category": item.category,
                "palette_start": item.palette_start,
                "palette_end": item.palette_end,
            }
            for item in order.items.all()
        ],
    }


def serialize_shopper(shopper):
    return {
        "id": shopper.id,
        "userId": shopper.user_id,
        "name": shopper.name,
        "email": shopper.email,
        "phone": shopper.phone,
        "addresses": [
            {
                "id": address.id,
                "label": address.label,
                "name": address.name,
                "line1": address.line1,
                "line2": address.line2,
                "phone": address.phone,
                "isDefault": address.is_default,
            }
            for address in shopper.addresses.all()
        ],
        "paymentMethods": [
            {
                "id": payment_method.id,
                "label": payment_method.label,
                "type": payment_method.method_type,
                "isDefault": payment_method.is_default,
            }
            for payment_method in shopper.payment_methods.all()
        ],
        "membership": {
            "plan": shopper.membership_plan,
            "renewal": shopper.membership_renewal,
            "perks": MEMBERSHIP_PERKS,
        },
        "orders": [
            serialize_order(order)
            for order in shopper.orders.prefetch_related("items").all()
        ],
    }


def serialize_cart(shopper):
    cart_items = shopper.cart_items.select_related("product").all()
    return {"items": [serialize_cart_item(item) for item in cart_items]}


@require_GET
def healthcheck(request):
    return JsonResponse({"status": "ok"})


@require_GET
def catalog_meta(request):
    categories = list(Product.objects.order_by("category").values_list("category", flat=True).distinct())
    featured_products = list(Product.objects.filter(featured=True)[:3])
    return JsonResponse(
        {
            "hero": {
                "eyebrow": "amazon",
                "title": "amazon",
                "subtitle": "Shop everyday finds, trending picks, and customer favourites.",
            },
            "categories": categories,
            "featured_products": [serialize_product(product) for product in featured_products],
            "pagination_demo": {
                "page_size": DEFAULT_PAGE_SIZE,
                "page_size_range": [MIN_PAGE_SIZE, MAX_PAGE_SIZE],
                "total_seeded_products": Product.objects.count(),
                "note": "Pagination adapts to the screen size and can request different page sizes from the backend.",
            },
        }
    )


@require_GET
def product_list(request):
    page = get_positive_int(request.GET.get("page"), 1)
    page_size = get_page_size(request)
    category = (request.GET.get("category") or "").strip()
    search = (request.GET.get("search") or "").strip()

    queryset = Product.objects.all()

    if category and category.lower() != "all":
        queryset = queryset.filter(category__iexact=category)

    if search:
        queryset = queryset.filter(
            Q(name__icontains=search)
            | Q(brand__icontains=search)
            | Q(description__icontains=search)
            | Q(category__icontains=search)
        )

    total_items = queryset.count()
    total_pages = max(ceil(total_items / page_size), 1)
    current_page = min(page, total_pages)
    start = (current_page - 1) * page_size
    end = start + page_size
    products = list(queryset[start:end])

    return JsonResponse(
        {
            "items": [serialize_product(product) for product in products],
            "pagination": {
                "page": current_page,
                "page_size": page_size,
                "total_items": total_items,
                "total_pages": total_pages,
                "has_previous": current_page > 1,
                "has_next": current_page < total_pages,
            },
            "filters": {
                "category": category or "All",
                "search": search,
            },
        }
    )


@require_GET
def product_detail(request, product_id):
    product = get_object_or_404(Product.objects.prefetch_related("reviews__shopper"), pk=product_id)
    related_products = list(
        Product.objects.filter(category=product.category).exclude(pk=product.pk).order_by("id")[:4]
    )

    return JsonResponse(
        {
            "product": serialize_product(product, include_reviews=True),
            "related_products": [serialize_product(item) for item in related_products],
        }
    )


@csrf_exempt
@require_POST
def register_account(request):
    payload = parse_body(request)
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    phone = (payload.get("phone") or "").strip()
    password = (payload.get("password") or "").strip()

    if not all([name, email, phone, password]):
        return JsonResponse({"error": "All fields are required."}, status=400)

    if Shopper.objects.filter(email__iexact=email).exists():
        return JsonResponse({"error": "An account with this email already exists."}, status=400)

    shopper = Shopper.objects.create(
        user_id=generate_user_id(email),
        name=name,
        email=email,
        phone=phone,
        password_hash=make_password(password),
    )
    create_default_profile_records(shopper)
    token = create_auth_token(shopper)

    return JsonResponse(
        {
            "token": token.token,
            "user": serialize_shopper(shopper),
        },
        status=201,
    )


@csrf_exempt
@require_POST
def sign_in_account(request):
    payload = parse_body(request)
    identifier = (payload.get("identifier") or "").strip()
    password = (payload.get("password") or "").strip()

    if not identifier or not password:
        return JsonResponse({"error": "User id or email and password are required."}, status=400)

    shopper = Shopper.objects.filter(
        Q(email__iexact=identifier) | Q(user_id__iexact=identifier)
    ).first()

    if not shopper or not check_password(password, shopper.password_hash):
        return JsonResponse({"error": "Invalid user id, email, or password."}, status=400)

    create_default_profile_records(shopper)
    token = create_auth_token(shopper)

    return JsonResponse({"token": token.token, "user": serialize_shopper(shopper)})


@csrf_exempt
@require_POST
def sign_out_account(request):
    token = get_token_from_request(request)
    if token:
        AuthToken.objects.filter(token=token).delete()
    return JsonResponse({"status": "signed_out"})


@require_GET
def account_profile(request):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    return JsonResponse({"user": serialize_shopper(shopper)})


@require_GET
def cart_detail(request):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    return JsonResponse(serialize_cart(shopper))


@csrf_exempt
@require_POST
def cart_add(request):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    payload = parse_body(request)
    product_id = payload.get("product_id")
    quantity = max(int(payload.get("quantity", 1) or 1), 1)
    product = get_object_or_404(Product, pk=product_id)

    cart_item, _ = CartItem.objects.get_or_create(
        shopper=shopper,
        product=product,
        defaults={"quantity": 0},
    )
    cart_item.quantity += quantity
    cart_item.save(update_fields=["quantity", "updated_at"])

    return JsonResponse(serialize_cart(shopper))


@csrf_exempt
@require_POST
def cart_set(request):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    payload = parse_body(request)
    product_id = payload.get("product_id")
    quantity = max(int(payload.get("quantity", 0) or 0), 0)
    cart_item = CartItem.objects.filter(shopper=shopper, product_id=product_id).first()

    if not cart_item:
        return JsonResponse(serialize_cart(shopper))

    if quantity == 0:
        cart_item.delete()
    else:
        cart_item.quantity = quantity
        cart_item.save(update_fields=["quantity", "updated_at"])

    return JsonResponse(serialize_cart(shopper))


@csrf_exempt
@require_POST
def cart_remove(request):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    payload = parse_body(request)
    product_id = payload.get("product_id")
    CartItem.objects.filter(shopper=shopper, product_id=product_id).delete()

    return JsonResponse(serialize_cart(shopper))


@csrf_exempt
@require_POST
def create_order(request):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    payload = parse_body(request)
    items_payload = payload.get("items") or []
    source = (payload.get("source") or "cart").strip()

    if not items_payload:
        return JsonResponse({"error": "No items provided for checkout."}, status=400)

    default_address = shopper.addresses.filter(is_default=True).first() or shopper.addresses.first()
    default_payment = shopper.payment_methods.filter(is_default=True).first() or shopper.payment_methods.first()

    if not default_address or not default_payment:
        create_default_profile_records(shopper)
        default_address = shopper.addresses.filter(is_default=True).first() or shopper.addresses.first()
        default_payment = shopper.payment_methods.filter(is_default=True).first() or shopper.payment_methods.first()

    with transaction.atomic():
        order = Order.objects.create(
            shopper=shopper,
            order_code=f"AMZ-{secrets.token_hex(4).upper()}",
            status="Preparing for dispatch",
            delivery_estimate=(timezone.now() + timedelta(days=3)).strftime("%d %b %Y"),
            total=Decimal("0.00"),
            payment_method=default_payment.method_type,
            ship_to=default_address.line1,
        )

        total = Decimal("0.00")
        product_ids = []

        for item in items_payload:
            product = get_object_or_404(Product, pk=item.get("id"))
            quantity = max(int(item.get("quantity", 1) or 1), 1)
            total += product.price * quantity
            product_ids.append(product.id)

            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                quantity=quantity,
                unit_price=product.price,
                delivery_info=product.delivery_info,
                category=product.category,
                palette_start=product.palette_start,
                palette_end=product.palette_end,
            )

        order.total = total
        order.save(update_fields=["total"])

        if source == "cart":
            CartItem.objects.filter(shopper=shopper, product_id__in=product_ids).delete()

    return JsonResponse({"order": serialize_order(order)})


@csrf_exempt
@require_POST
def create_review(request, product_id):
    shopper, error_response = require_authenticated_shopper(request)
    if error_response:
        return error_response

    payload = parse_body(request)
    rating = int(payload.get("rating", 0) or 0)
    title = (payload.get("title") or "").strip()
    comment = (payload.get("comment") or "").strip()

    if rating < 1 or rating > 5 or not title or not comment:
        return JsonResponse({"error": "Rating, title, and comment are required."}, status=400)

    product = get_object_or_404(Product.objects.prefetch_related("reviews__shopper"), pk=product_id)
    review = Review.objects.create(
        shopper=shopper,
        product=product,
        rating=rating,
        title=title,
        comment=comment,
    )
    product.refresh_from_db()

    return JsonResponse(
        {
            "review": serialize_review(review),
            "product": serialize_product(product, include_reviews=True),
        },
        status=201,
    )
