from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.healthcheck, name="healthcheck"),
    path("manifest/", views.game_manifest, name="game-manifest"),
    path("generate/", views.generate_multiverse, name="generate-multiverse"),
]
