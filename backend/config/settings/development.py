"""
Django development settings for Fulton Safe project.

Extends base settings with development-specific overrides.
"""

from .base import *  # noqa: F401, F403


# =============================================================================
# Debug
# =============================================================================

DEBUG = True

ALLOWED_HOSTS = ['localhost', '127.0.0.1']


# =============================================================================
# Ngrok (auto-tunnel for development)
# =============================================================================

NGROK_ENABLED = True
