from django.urls import path, re_path
from . import views
from . import api_views

urlpatterns = [
    # API endpoints
    path('api/categories/', api_views.CategoryListAPIView.as_view(), name='api-categories'),
    path('api/products/', api_views.ProductListAPIView.as_view(), name='api-products'),
    
    # Frontend views
    path('', views.home, name='home'),
    re_path(r'^dashboard/(?P<path>.*)$', views.dashboard, name='dashboard'),
    path('legacy/', views.legacy_home, name='legacy_home'),
]
