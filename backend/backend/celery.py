from __future__ import absolute_import, unicode_literals
import os
from celery import Celery
import multiprocessing

multiprocessing.set_start_method('spawn', force=True)

# Correct this line to match your project name
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

app = Celery('backend')  # Change the name to match your project name

# Using a string here means the worker doesn't have to serialize
# the configuration object to child processes.
app.config_from_object('django.conf:settings', namespace='CELERY')

# Load task modules from all registered Django app configs.
app.autodiscover_tasks()