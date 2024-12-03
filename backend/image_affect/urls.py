from django.urls import path
from . import views

urlpatterns = [
    path('api/scroll-sessions/', views.ScrollSessionsPreviewAPI.as_view(), name='scroll-sessions-preview'),
    path('api/scroll-sessions/<str:task_id>/', views.DeleteScrollSessionAPI.as_view(), name='delete-scroll-session'),
    path('api/images-wall/<str:task_id>/', views.ImagesWallAPI.as_view(), name='images-wall'),
    path('api/images/<str:task_id>/', views.ImagesDetailAPI.as_view(), name='images-detail'),
    path('api/images/delete/<int:image_id>/', views.DeleteImageAPI.as_view(), name='delete-image'),
]