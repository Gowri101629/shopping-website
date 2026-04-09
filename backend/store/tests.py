import json

from django.test import TestCase


class ProductApiTests(TestCase):
    def test_catalog_meta_returns_categories(self):
        response = self.client.get("/api/catalog/")
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["pagination_demo"]["total_seeded_products"], 50)
        self.assertIn("Audio", payload["categories"])

    def test_products_endpoint_is_paginated(self):
        response = self.client.get("/api/products/?page=1")
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(len(payload["items"]), 8)
        self.assertEqual(payload["pagination"]["total_pages"], 7)

    def test_products_endpoint_filters_by_category(self):
        response = self.client.get("/api/products/?category=Audio")
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(all(item["category"] == "Audio" for item in payload["items"]))

    def test_product_detail_returns_product_payload(self):
        response = self.client.get("/api/products/1/")
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["product"]["id"], 1)
        self.assertIn("related_products", payload)

    def test_register_sign_in_and_account_profile_flow(self):
        register_response = self.client.post(
            "/api/auth/register/",
            data=json.dumps(
                {
                    "name": "Asha Sharma",
                    "email": "asha@example.com",
                    "phone": "9876543210",
                    "password": "secret123",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(register_response.status_code, 201)
        token = register_response.json()["token"]

        account_response = self.client.get(
            "/api/account/",
            HTTP_AUTHORIZATION=f"Token {token}",
        )
        self.assertEqual(account_response.status_code, 200)
        account_payload = account_response.json()["user"]
        self.assertEqual(account_payload["email"], "asha@example.com")
        self.assertEqual(len(account_payload["addresses"]), 2)

    def test_cart_review_and_order_are_persisted_in_backend(self):
        register_response = self.client.post(
            "/api/auth/register/",
            data=json.dumps(
                {
                    "name": "Ravi Kumar",
                    "email": "ravi@example.com",
                    "phone": "9999999999",
                    "password": "secret123",
                }
            ),
            content_type="application/json",
        )
        token = register_response.json()["token"]

        cart_response = self.client.post(
            "/api/cart/add/",
            data=json.dumps({"product_id": 1, "quantity": 1}),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Token {token}",
        )
        self.assertEqual(cart_response.status_code, 200)
        self.assertEqual(len(cart_response.json()["items"]), 1)

        review_response = self.client.post(
            "/api/products/1/reviews/",
            data=json.dumps(
                {
                    "rating": 5,
                    "title": "Excellent purchase",
                    "comment": "Really happy with the product quality.",
                }
            ),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Token {token}",
        )
        self.assertEqual(review_response.status_code, 201)
        self.assertEqual(review_response.json()["product"]["reviews"][0]["title"], "Excellent purchase")

        order_response = self.client.post(
            "/api/orders/create/",
            data=json.dumps({"source": "cart", "items": [{"id": 1, "quantity": 1}]}),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Token {token}",
        )
        self.assertEqual(order_response.status_code, 200)
        self.assertIn("order", order_response.json())
