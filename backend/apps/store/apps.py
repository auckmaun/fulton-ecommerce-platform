from django.apps import AppConfig


class StoreConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.store'
    verbose_name = 'Tienda'

    def ready(self):
        import sys
        if 'runserver' in sys.argv:
            from utils.ngrok import start_ngrok
            start_ngrok()
