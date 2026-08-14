import json
import logging
import uuid
from django.shortcuts import get_object_or_404, redirect
from django.views.generic import TemplateView, ListView, View, DetailView
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
import google.generativeai as genai
from qdrant_client import QdrantClient
from qdrant_client.http.exceptions import UnexpectedResponse

from apps.store.models import Product, Category
from apps.dashboard.models import Order, OrderItem
from apps.store.cart import Cart

logger = logging.getLogger(__name__)

genai.configure(api_key="TU_GEMINI_KEY")
model = genai.GenerativeModel('gemini-1.5-flash')
qdrant = QdrantClient(url="http://localhost:6333")

class HomeView(TemplateView):
    template_name = 'store/index.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['categories'] = Category.objects.all()
        context['top_products'] = Product.objects.filter(is_featured=True)[:4]
        context['products_count'] = Product.objects.count()
        return context

class NosotrosView(TemplateView):
    template_name = 'store/nosotros.html'

class ProductosView(ListView):
    template_name = 'store/productos.html'
    context_object_name = 'products'
    
    def get_queryset(self):
        queryset = Product.objects.all()
        cat_slug = self.request.GET.get('cat')
        if cat_slug:
            queryset = queryset.filter(category__slug=cat_slug)
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['categories'] = Category.objects.all()
        cat_slug = self.request.GET.get('cat')
        if cat_slug:
            context['current_category'] = Category.objects.filter(slug=cat_slug).first()
        return context

class ProductoView(DetailView):
    model = Product
    template_name = 'store/producto.html'
    context_object_name = 'product'

class ContactoView(TemplateView):
    template_name = 'store/contacto.html'

class CartAddView(View):
    def post(self, request, product_id):
        cart = Cart(request)
        product = get_object_or_404(Product, id=product_id)
        quantity = int(request.POST.get('quantity', 1))
        cart.add(product=product, quantity=quantity)
        messages.success(request, f"{product.name} fue agregado al carrito.")
        return redirect('store:carrito')

class CartRemoveView(View):
    def post(self, request, product_id):
        cart = Cart(request)
        product = get_object_or_404(Product, id=product_id)
        cart.remove(product)
        messages.success(request, f"{product.name} fue eliminado del carrito.")
        return redirect('store:carrito')

class CarritoView(TemplateView):
    template_name = 'store/carrito.html'

class CheckoutView(TemplateView):
    template_name = 'store/checkout.html'
    
    def post(self, request, *args, **kwargs):
        cart = Cart(request)
        if len(cart) == 0:
            messages.error(request, "Tu carrito está vacío.")
            return redirect('store:carrito')
            
        name = request.POST.get('name')
        email = request.POST.get('email')
        
        # Generar un número de orden único
        order_number = str(uuid.uuid4().hex)[:10].upper()
        
        order = Order.objects.create(
            order_number=order_number,
            customer_name=name,
            customer_email=email,
            total_amount=cart.get_total_price(),
            status='PENDING'
        )
        
        for item in cart:
            OrderItem.objects.create(
                order=order,
                product=item['product'],
                quantity=item['quantity'],
                price_at_time=item['price']
            )
            
        cart.clear()
        messages.success(request, f"¡Orden {order_number} procesada exitosamente! Nos contactaremos pronto.")
        return redirect('store:home')

@csrf_exempt
@require_POST
def chatbot_rag_view(request):
    try:
        query = json.loads(request.body).get("question")
        if not query:
            return JsonResponse({"error": "Param 'question' missing"}, status=400)

        embed_res = genai.embed_content(model="models/text-embedding-004", content=query)
        
        hits = qdrant.search(
            collection_name="fulton_manuals",
            query_vector=embed_res['embedding'],
            limit=3
        )
        context = "\n".join([h.payload.get("content", "") for h in hits])

        prompt = f"Asesor de ventas de cajas fuertes. Usa este catálogo/manual:\n{context}\n\nUsuario: {query}\nRespuesta:"
        response = model.generate_content(prompt)
        
        return JsonResponse({"answer": response.text})

    except UnexpectedResponse as e:
        logger.error(f"Qdrant DB down: {e}")
        return JsonResponse({"error": "db_offline", "fallback": "Catálogo no disponible."}, status=503)
    except Exception as e:
        logger.error(f"API Error: {e}")
        return JsonResponse({"error": "llm_failure", "fallback": "Servicio sobrecargado."}, status=500)
