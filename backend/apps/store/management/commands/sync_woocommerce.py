import json
import urllib.request
import urllib.error
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from django.utils.html import strip_tags
from django.core.files.base import ContentFile
from apps.store.models import Category, Product

class Command(BaseCommand):
    help = 'Sincroniza categorías y productos desde fultonsafe.com WooCommerce Store API'

    def fetch_json(self, url):
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        try:
            with urllib.request.urlopen(req) as response:
                return json.loads(response.read().decode())
        except urllib.error.URLError as e:
            self.stderr.write(f"Error fetching {url}: {e}")
            return None

    def handle(self, *args, **kwargs):
        base_url = 'https://fultonsafe.com/wp-json/wc/store'
        
        self.stdout.write(self.style.NOTICE('1. Obteniendo categorías...'))
        cats = self.fetch_json(f"{base_url}/products/categories?per_page=100")
        
        category_map = {}
        if cats:
            for cat_data in cats:
                name = cat_data.get('name')
                
                # WooCommerce sometimes returns Uncategorized as a default
                if name == "Uncategorized":
                    continue
                    
                description = strip_tags(cat_data.get('description', ''))
                
                cat_obj, created = Category.objects.update_or_create(
                    name=name,
                    defaults={
                        'slug': slugify(name),
                        'description': description
                    }
                )
                category_map[cat_data['id']] = cat_obj
                self.stdout.write(f" - {'Creada' if created else 'Actualizada'} categoría: {name}")
                
        self.stdout.write(self.style.NOTICE('\n2. Obteniendo productos...'))
        
        page = 1
        total_fetched = 0
        while True:
            url = f"{base_url}/products?per_page=20&page={page}"
            self.stdout.write(f"   -> Fetching page {page}...")
            products = self.fetch_json(url)
            
            if not products:
                break
                
            for prod in products:
                name = prod.get('name')
                raw_price = prod.get('prices', {}).get('price', "0")
                minor_unit = prod.get('prices', {}).get('currency_minor_unit', 2)
                
                try:
                    price = float(raw_price) / (10 ** minor_unit)
                except ValueError:
                    price = 0.0

                desc = strip_tags(prod.get('description', ''))
                short_desc = strip_tags(prod.get('short_description', ''))
                
                # Resolve category
                cat_obj = None
                categories = prod.get('categories', [])
                if categories:
                    primary_cat_id = categories[0].get('id')
                    cat_obj = category_map.get(primary_cat_id)
                
                if not cat_obj:
                    # Fallback category
                    cat_obj, _ = Category.objects.get_or_create(name='General', defaults={'slug': 'general'})
                
                # Build defaults
                defaults = {
                    'slug': slugify(name)[:200],
                    'category': cat_obj,
                    'price': price,
                    'stock': 10, # Mock stock
                    'description': desc,
                    'short_description': short_desc[:255] if short_desc else ''
                }
                
                product_obj, created = Product.objects.update_or_create(
                    name=name,
                    defaults=defaults
                )
                
                total_fetched += 1
                
                # Image processing
                images = prod.get('images', [])
                if images and not product_obj.image:
                    image_url = images[0].get('src')
                    if image_url:
                        self.stdout.write(f"   -> Descargando imagen para {name}...")
                        try:
                            img_req = urllib.request.Request(image_url, headers={'User-Agent': 'Mozilla/5.0'})
                            with urllib.request.urlopen(img_req) as response:
                                img_data = response.read()
                                file_name = image_url.split('/')[-1]
                                product_obj.image.save(file_name, ContentFile(img_data), save=True)
                        except Exception as e:
                            self.stderr.write(f"   Error descargando imagen: {e}")
                
            page += 1
            
        self.stdout.write(self.style.SUCCESS(f'\n¡Éxito! Sincronizados {len(category_map)} categorías y {total_fetched} productos.'))
