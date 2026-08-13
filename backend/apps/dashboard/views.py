from django.shortcuts import render
from django.contrib.admin.views.decorators import staff_member_required
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta
import json

from apps.dashboard.models import Order, Expense
from apps.store.models import Product

@staff_member_required
def dashboard_home(request):
    now = timezone.now()
    thirty_days_ago = now - timedelta(days=30)

    # Metrics
    recent_orders = Order.objects.filter(date__gte=thirty_days_ago)
    recent_expenses = Expense.objects.filter(date__gte=thirty_days_ago.date())

    total_sales = recent_orders.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
    total_expenses = recent_expenses.aggregate(Sum('amount'))['amount__sum'] or 0
    net_profit = total_sales - total_expenses

    orders_count = recent_orders.count()

    # Chart Data: Last 7 days
    labels = []
    sales_data = []
    expenses_data = []
    
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        labels.append(day.strftime('%d %b'))
        
        # Sales that day
        day_sales = Order.objects.filter(date__range=(day_start, day_end)).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        sales_data.append(float(day_sales))
        
        # Expenses that day
        day_expenses = Expense.objects.filter(date=day.date()).aggregate(Sum('amount'))['amount__sum'] or 0
        expenses_data.append(float(day_expenses))

    context = {
        'total_sales': total_sales,
        'total_expenses': total_expenses,
        'net_profit': net_profit,
        'orders_count': orders_count,
        'chart_labels': json.dumps(labels),
        'chart_sales': json.dumps(sales_data),
        'chart_expenses': json.dumps(expenses_data),
    }

    return render(request, 'dashboard/index.html', context)
