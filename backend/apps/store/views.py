from django.shortcuts import render

def home(request):
    return render(request, 'store/landing.html')

def dashboard(request, path=''):
    return render(request, 'store/dashboard.html')

def legacy_home(request):
    return render(request, 'store/index.html')
