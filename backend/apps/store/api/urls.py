"""
API URL configuration for the store app.
"""

from django.urls import path
from .views import CategoryListAPIView, ProductListAPIView

app_name = 'store-api'

urlpatterns = [
    path('categories/', CategoryListAPIView.as_view(), name='category-list'),
    path('products/', ProductListAPIView.as_view(), name='product-list'),
]
