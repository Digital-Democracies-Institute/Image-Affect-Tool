from django.urls import path
from .views import load_home, upload_video, upload_success, task_history, task_in_progress, RegisterAPI, LoginAPI, UploadVideoAPI, TaskHistoryAPI, ProgressAPI, TaskInProgressAPI

from django.contrib.auth import views as auth_views
from .auth_views import register, approval_pending, register_with_token

urlpatterns = [
    path('', load_home, name='index_loaded'),
    path('upload/', upload_video, name='upload_video'),
    path('success/', upload_success, name='success_url'),
    path('history/', task_history, name='task_history'),
    path('in_progress/', task_in_progress, name='task_in_progress'),
    path('login/', auth_views.LoginView.as_view(), name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('register/', register, name='register'),
    path('approval-pending/', approval_pending, name='approval_pending'),
    path('signup/', register_with_token, name="register_with_token"),

    path('api/register/', RegisterAPI.as_view(), name='api_register'),
    path('api/login/', LoginAPI.as_view(), name='api_login'),
    path('api/upload/', UploadVideoAPI.as_view(), name='api_upload_video'),
    path('api/history/', TaskHistoryAPI.as_view(), name='api_task_history'),
    path('api/in_progress/', TaskInProgressAPI.as_view(), name='api_task_in_progress'),
    path('api/register_with_token/', register_with_token, name="register_with_token"),
    path('api/progress/<uuid:task_id>/', ProgressAPI.as_view(),name='task-progress'),
]
