import os, django, re, urllib.request
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()
from apps.store.models import Product
for p in Product.objects.all():
    try:
        url = f"https://fultonsafe.com/producto/{p.slug}/"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req, timeout=5).read().decode('utf-8')
        m = re.search(r'woocommerce-product-details__short-description[^>]*>(.*?)</div>', html, re.S)
        if not m:
            m = re.search(r'id="tab-description"[^>]*>(.*?)</div>', html, re.S)
        if m:
            clean = re.sub(r'<[^>]+>', ' ', m.group(1)).strip()
            p.description = ' '.join(clean.split())
            p.save()
            print(f"OK {p.slug}")
    except Exception as e:
        print(f"ERR {p.slug}")
