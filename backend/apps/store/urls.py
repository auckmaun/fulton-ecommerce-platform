from django.urls import path
from .views import (
    HomeView,
    NosotrosView,
    ProductosView,
    ProductoView,
    ContactoView,
    CarritoView,
    CheckoutView,
)

app_name = 'store'

urlpatterns = [
    path('', HomeView.as_view(), name='home'),
    path('nosotros/', NosotrosView.as_view(), name='nosotros'),
    path('productos/', ProductosView.as_view(), name='productos'),
    path('producto/', ProductoView.as_view(), name='producto'),
    path('contacto/', ContactoView.as_view(), name='contacto'),
    path('carrito/', CarritoView.as_view(), name='carrito'),
    path('checkout/', CheckoutView.as_view(), name='checkout'),
]
