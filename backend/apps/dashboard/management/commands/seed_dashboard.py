import random
from datetime import timedelta
from django.utils import timezone
from django.core.management.base import BaseCommand
from apps.store.models import Product
from apps.dashboard.models import Order, OrderItem, Expense

class Command(BaseCommand):
    help = 'Genera datos de prueba de ventas y gastos para el Dashboard'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.NOTICE('Borrando datos anteriores...'))
        Order.objects.all().delete()
        Expense.objects.all().delete()

        products = list(Product.objects.all())
        if not products:
            self.stderr.write("No hay productos. Corre sync_woocommerce primero.")
            return

        self.stdout.write(self.style.NOTICE('Generando Órdenes (últimos 3 meses)...'))
        now = timezone.now()
        
        # Create ~50 orders in the last 90 days
        for i in range(50):
            days_ago = random.randint(0, 90)
            order_date = now - timedelta(days=days_ago)
            
            order = Order.objects.create(
                order_number=f"FS-{1000 + i}",
                customer_name=f"Cliente {i}",
                customer_email=f"cliente{i}@ejemplo.com",
                status=random.choice(['PAID', 'PAID', 'PAID', 'PENDING', 'SHIPPED']),
            )
            # Adjust creation date which is auto_now_add
            Order.objects.filter(id=order.id).update(date=order_date)
            
            # 1 to 3 items per order
            total = 0
            for _ in range(random.randint(1, 3)):
                prod = random.choice(products)
                qty = random.randint(1, 2)
                # Since all products imported have price 0.0, we generate a mock price for the dashboard
                mock_price = random.randint(1000, 15000)
                
                OrderItem.objects.create(
                    order=order,
                    product=prod,
                    quantity=qty,
                    price_at_time=mock_price
                )
                total += mock_price * qty
            
            order.total_amount = total
            order.save()

        self.stdout.write(self.style.NOTICE('Generando Gastos (últimos 3 meses)...'))
        expenses_data = [
            ("Renta Oficina", "OPERATIONAL", 5000),
            ("Marketing Google", "MARKETING", 2500),
            ("Nómina Quincenal", "PAYROLL", 12000),
            ("Licencias Software", "SOFTWARE", 800),
            ("Material Empaque", "OPERATIONAL", 1500),
            ("Mantenimiento", "OTHER", 900),
        ]
        
        for i in range(30):
            days_ago = random.randint(0, 90)
            exp_date = now - timedelta(days=days_ago)
            
            title, cat, base_amount = random.choice(expenses_data)
            amount = base_amount + random.randint(-500, 500)
            
            Expense.objects.create(
                title=title,
                category=cat,
                amount=amount,
                date=exp_date.date(),
            )
            
        self.stdout.write(self.style.SUCCESS('¡Datos generados exitosamente!'))
