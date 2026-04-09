from django.contrib import admin
from django.shortcuts import render
from django.urls import include, path, re_path


def frontend_app(request):
    return render(request, "index.html")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("store.urls")),
    re_path(r"^(?!api/|admin/|static/).*$", frontend_app, name="frontend-app"),
]
