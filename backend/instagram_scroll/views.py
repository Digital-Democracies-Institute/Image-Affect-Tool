
from django.core.files.storage import FileSystemStorage
from django.core.files.storage import default_storage
from django.conf import settings
from django.shortcuts import render, redirect

from django.contrib.auth.decorators import login_required

from django.http import JsonResponse

from .forms import VideoUploadForm
from .tasks import process_video
from .models import TaskMetadata
import os

@login_required
def upload_video(request):
    username = request.GET.get('user', 'demo')
    if request.method == 'POST':
        form = VideoUploadForm(request.POST, request.FILES)
        if form.is_valid():
            video = request.FILES['video']
            fs = FileSystemStorage(location=settings.MEDIA_ROOT)
            filename = fs.save(video.name, video)
            full_file_path = os.path.join(settings.MEDIA_ROOT, filename)
            print(f"File saved at: {full_file_path}")  # Debug print
            print(f"File exists: {os.path.exists(full_file_path)}")
            print(f"File size: {os.path.getsize(full_file_path)}")
            print(f"Contents of MEDIA_ROOT: {os.listdir(settings.MEDIA_ROOT)}")
            process_video.delay(full_file_path, username)
            return redirect('task_history')
    else:
        form = VideoUploadForm()
    return render(request, 'instagram_scroll/upload_video.html', {'form': form, 'username': username})

@login_required
def load_home(request):
    return render(request, 'instagram_scroll/index.html')

@login_required
def upload_success(request):
    return render(request, 'instagram_scroll/upload_success.html')

@login_required
def task_history(request):
    tasks = TaskMetadata.objects.all().order_by('-created_at')
    return render(request, 'instagram_scroll/task_history.html', {'tasks': tasks})

@login_required
def task_in_progress(request):
    tasks = TaskMetadata.objects.filter(status='IN_PROGRESS').order_by('-created_at')
    return render(request, 'instagram_scroll/task_in_progress.html', {'tasks': tasks})