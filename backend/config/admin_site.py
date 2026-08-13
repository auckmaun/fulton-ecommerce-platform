from django.contrib.admin import AdminSite
from django.utils.translation import gettext_lazy as _

class FultonAdminSite(AdminSite):
    site_header = "Fulton Safe | Administrador"
    site_title = "Portal Fulton Safe"
    index_title = "Dashboard de Control"

    def index(self, request, extra_context=None):
        from apps.store.models import Product, Category
        
        extra_context = extra_context or {}
        
        # Calculate business metrics
        extra_context['total_products'] = Product.objects.count()
        extra_context['total_categories'] = Category.objects.count()
        extra_context['low_stock_products'] = Product.objects.filter(stock__lte=5).count()
        extra_context['featured_products'] = Product.objects.filter(is_featured=True).count()
        
        return super().index(request, extra_context=extra_context)
