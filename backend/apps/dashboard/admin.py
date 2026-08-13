from django.contrib import admin
from .models import Order, OrderItem, Expense

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'order_number', 'customer_name', 'status', 'total_amount', 'date']
    list_filter = ['status', 'date']
    search_fields = ['order_number', 'customer_name', 'customer_email']
    inlines = [OrderItemInline]

@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'category', 'amount', 'date']
    list_filter = ['category', 'date']
    search_fields = ['title', 'description']
