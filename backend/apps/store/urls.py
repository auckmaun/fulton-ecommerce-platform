from django.urls import path
from .views import (
    HomeView,
    NosotrosView,
    ProductosView,
    ProductoView,
    ContactoView,
    CarritoView,
    CheckoutView,
    CartAddView,
    CartRemoveView,
    chatbot_rag_view,
)

app_name = 'store'

urlpatterns = [
    path('', HomeView.as_view(), name='home'),
    path('nosotros/', NosotrosView.as_view(), name='nosotros'),
    path('productos/', ProductosView.as_view(), name='productos'),
    path('producto/<int:pk>/', ProductoView.as_view(), name='producto'),
    path('contacto/', ContactoView.as_view(), name='contacto'),
    path('carrito/', CarritoView.as_view(), name='carrito'),
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('cart/add/<int:product_id>/', CartAddView.as_view(), name='cart_add'),
    path('cart/remove/<int:product_id>/', CartRemoveView.as_view(), name='cart_remove'),
    path('api/chatbot/', chatbot_rag_view, name='chatbot_rag'),
]
