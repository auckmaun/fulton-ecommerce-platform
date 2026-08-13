"""
Settings package for Fulton Safe project.

Imports development settings by default. For production, set the
DJANGO_SETTINGS_MODULE environment variable to 'config.settings.production'.
"""

from .development import *  # noqa: F401, F403
