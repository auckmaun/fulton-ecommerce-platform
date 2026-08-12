from django.shortcuts import render

def home(request):
    return render(request, 'store/app.html')

def legacy_home(request):
    return render(request, 'store/index.html')
