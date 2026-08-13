from django.contrib.admin.apps import AdminConfig

class FultonAdminConfig(AdminConfig):
    default_site = 'config.admin_site.FultonAdminSite'
