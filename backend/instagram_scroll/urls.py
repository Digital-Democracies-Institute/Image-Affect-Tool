from django.urls import path
from .views import trigger_task, load_home, upload_video, upload_success, task_history, task_in_progress

urlpatterns = [
    path('AgnosticScrap/<str:filename>', trigger_task, name='trigger_task'),
    path('', load_home, name='index_loaded'),
    path('upload/', upload_video, name='upload_video'),
    path('success/', upload_success, name='success_url'),
    path('history/', task_history, name='task_history'),
    path('in_progress/', task_in_progress, name='task_in_progress'),
]
