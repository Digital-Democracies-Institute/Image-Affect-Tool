
from django.core.files.storage import FileSystemStorage
from django.conf import settings
from django.shortcuts import render, redirect

from django.http import JsonResponse
from .tasks import download_and_process_video

from .forms import VideoUploadForm
from .tasks import process_video
from .models import TaskMetadata


def trigger_task(request, filename):
    download_and_process_video.delay(filename)
    return JsonResponse({'status': 'Task has been queued'})


def upload_video(request):
    username = request.GET.get('user', 'demo')
    if request.method == 'POST':
        form = VideoUploadForm(request.POST, request.FILES)
        if form.is_valid():
            video = request.FILES['video']
            fs = FileSystemStorage(location=settings.MEDIA_ROOT)
            filename = fs.save(video.name, video)
            file_path = fs.path(filename)

            process_video.delay(file_path,username)  # Send the path to the Celery task
            return redirect('task_history')  # Redirect after post
    else:
        form = VideoUploadForm()
    return render(request, 'instagram_scroll/upload_video.html', {'form': form, 'username': username})


def load_home(request):
    return render(request, 'instagram_scroll/index.html')

def upload_success(request):
    return render(request, 'instagram_scroll/upload_success.html')

def task_history(request):
    tasks = TaskMetadata.objects.all().order_by('-created_at')
    return render(request, 'instagram_scroll/task_history.html', {'tasks': tasks})

def task_in_progress(request):
    tasks = TaskMetadata.objects.filter(status='IN_PROGRESS').order_by('-created_at')
    return render(request, 'instagram_scroll/task_in_progress.html', {'tasks': tasks})