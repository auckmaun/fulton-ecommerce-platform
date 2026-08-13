from django.views.generic import TemplateView

class HomeView(TemplateView):
    template_name = 'store/index.html'

class NosotrosView(TemplateView):
    template_name = 'store/nosotros.html'

class ProductosView(TemplateView):
    template_name = 'store/productos.html'

class ProductoView(TemplateView):
    template_name = 'store/producto.html'

class ContactoView(TemplateView):
    template_name = 'store/contacto.html'

class CarritoView(TemplateView):
    template_name = 'store/carrito.html'

class CheckoutView(TemplateView):
    template_name = 'store/checkout.html'
