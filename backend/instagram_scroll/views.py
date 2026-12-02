import uuid
from django.core.exceptions import ValidationError
from django.core.files.storage import FileSystemStorage
from django.core.files.storage import default_storage
from django.conf import settings
from django.shortcuts import render, redirect
from rest_framework.decorators import api_view, permission_classes
from math import floor

from django.contrib.auth.decorators import login_required

from django.http import JsonResponse

from .forms import VideoUploadForm
from .models import TaskMetadata, RegistrationToken
from backend import celery_app
import os


def enqueue_process_video(*args):
    """Queue the video-processing task by name. The web server then never imports the task
    module (and with it torch and OpenCV); only the Celery worker loads it."""
    return celery_app.send_task("instagram_scroll.tasks.process_video", args=list(args))

from .serializers import UserSerializer, TaskMetadataSerializer

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken

from rest_framework.permissions import IsAuthenticated
from .serializers import ChangePasswordSerializer

from celery.result import AsyncResult
from django.utils import timezone
from django.http import JsonResponse

@login_required
def upload_video(request):
    # the upload belongs to the logged-in account (this used to come from a ?user= URL parameter)
    username = request.user.username
    if request.method == 'POST':
        form = VideoUploadForm(request.POST, request.FILES)
        if form.is_valid():
            # same per-user limit as the app's upload API
            if TaskMetadata.objects.filter(user=request.user).count() >= 10:
                form.add_error(None, "You've reached our upload limit of 10 videos.")
                return render(request, 'instagram_scroll/upload_video.html', {'form': form, 'username': username})
            video = request.FILES['video']
            fs = FileSystemStorage(location=settings.MEDIA_ROOT)
            filename = fs.save(video.name, video)
            full_file_path = os.path.join(settings.MEDIA_ROOT, filename)
            # record the session first, as the upload API does: the task needs its id
            task = TaskMetadata.objects.create(
                user=request.user,
                username=username,
                video_filename=filename,
                file_size=video.size,
                status="uploaded",
                task_id=str(uuid.uuid4())
            )
            async_res = enqueue_process_video(full_file_path, username, task.id)
            task.task_id = async_res.id
            task.save(update_fields=["task_id"])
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
    if not request.user.is_staff:
        tasks = tasks.filter(user=request.user)
    return render(request, 'instagram_scroll/task_history.html', {'tasks': tasks})

@login_required
def task_in_progress(request):
    tasks = TaskMetadata.objects.filter(status='IN_PROGRESS').order_by('-created_at')
    if not request.user.is_staff:
        tasks = tasks.filter(user=request.user)
    return render(request, 'instagram_scroll/task_in_progress.html', {'tasks': tasks})


class ProgressAPI(APIView):
    """
    GET /instagram_scroll/api/progress/<uuid:task_id>/
    ⇢ {"progress":   0-99 = estimating, 100 = done, -1 = failed
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id, *args, **kwargs):
        tid = str(task_id)
        try:
            meta = TaskMetadata.objects.get(task_id=tid, user=request.user)
        except TaskMetadata.DoesNotExist:
            return JsonResponse({"progress": -1}, status=404)

        # 1. finished?
        if meta.status == "COMPLETED":
            return JsonResponse({"progress": 100})

        # 2. celery says it crashed?
        if AsyncResult(tid).failed():
            return JsonResponse({"progress": -1})

        # 3. soft estimate (time based)
        elapsed = (timezone.now() - meta.created_at).total_seconds()
        est     = meta.expected_total_seconds()
        pct     = max(1, min(99, int(elapsed / est * 100)))

        # admin view of tasks is a lower priority for now. seperate branch
        # persist for admin view
        #if pct != meta.progress:
        #    meta.progress = pct
        #    meta.save(update_fields=["progress"])

        return JsonResponse({"progress": pct})

class RegisterAPI(generics.GenericAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        data = request.data.copy()
        token_value = data.get("token", None)
        user_should_be_active = False

        # check for the token
        if token_value:
            try:
                token = RegistrationToken.objects.get(token=token_value)
                if not token.is_valid():
                    return Response({"error": "Token is invalid, expired, or revoked"}, status=400)
                user_should_be_active = True
            except (RegistrationToken.DoesNotExist, ValidationError):  # ValidationError: not a UUID
                return Response({"error": "Token is invalid"}, status=400)


        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        user.is_active = user_should_be_active  # Set user as inactive by default
        user.save()

        # mark token as used if it was valid
        if token_value and user_should_be_active:
            token.times_used += 1
            token.used_by.add(user)
            token.save()
            # login(request, user)

        return Response({
            "user": UserSerializer(user, context=self.get_serializer_context()).data,
            "message": ("User registered successfully and logged in" if user_should_be_active else "User registered successfully. Please wait for account approval.")
        }, status = 201)


class LoginAPI(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        if not user.is_active:
            return Response({"error": "Account is not active"}, status=status.HTTP_403_FORBIDDEN)
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user_id': user.pk,
            'email': user.email
        })
    

class ChangePasswordAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        old_password = serializer.validated_data['old_password']
        new_password = serializer.validated_data['new_password']
        
        # Check if the old password is correct
        if not user.check_password(old_password):
            return Response({'old_password': ['Incorrect password.']}, status=status.HTTP_400_BAD_REQUEST)
        
        # Set the new password
        user.set_password(new_password)
        user.save()
        
        return Response({'detail': 'Password updated successfully'}, status=status.HTTP_200_OK)


class UploadVideoAPI(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        user = request.user
        # check the user's upload count for limit
        upload_count = TaskMetadata.objects.filter(user=user).count()
        if upload_count >= 10:
            return Response({"error": "You've reached our upload limit of 10 videos. Sorry! We lack the resources to allow for unlimited video uploads. The little gnomes inside our server are unionized and there's no way to sneak around this limitation."}, status=403)


        print("request.FILES:", request.FILES)
        print("request.data:", request.data)
        video_file = request.data.get('video')
        if not video_file:
            return Response({'error': 'No video file provided'}, status=status.HTTP_400_BAD_REQUEST)

        # debug logging
        print("Received video_file:", type(video_file))
        print("Request data:", request.data)

        # trying .FILES first
        video_file = request.FILES.get('video')
        if not video_file:
            return Response({'error': 'No video file provided'}, status=400)

        # handle if video_file is a string
        if isinstance(video_file, str):
            # create a filename from timestamp or use a default name
            from datetime import datetime
            filename = f"video_{datetime.now().strftime('%Y%m%d_%H%M%S')}.mp4"
        else:
            filename = video_file.name

        fs = FileSystemStorage(location=settings.MEDIA_ROOT)
        saved_filename = fs.save(filename, video_file)
        full_file_path = os.path.join(settings.MEDIA_ROOT, saved_filename)

        task = TaskMetadata.objects.create(
            user=request.user,
            username=request.user.username,
            video_filename=saved_filename,
            file_size=video_file.size,
            status="uploaded",
            task_id=str(uuid.uuid4())
        )

        async_res = enqueue_process_video(full_file_path, request.user.username, task.id)
        
        # grabbing real uuid
        task.task_id = async_res.id
        task.save(update_fields=["task_id"])

        return Response({'message': 'Video uploaded and processing started','task_id': async_res.id, }, status=status.HTTP_202_ACCEPTED) # task_id for the app

class TaskHistoryAPI(generics.ListAPIView):
    serializer_class = TaskMetadataSerializer

    def get_queryset(self):
        qs = TaskMetadata.objects.all().order_by('-created_at')
        if not self.request.user.is_staff:
            qs = qs.filter(user=self.request.user)
        return qs

class TaskInProgressAPI(generics.ListAPIView):
    serializer_class = TaskMetadataSerializer

    def get_queryset(self):
        qs = TaskMetadata.objects.filter(status='IN_PROGRESS').order_by('-created_at')
        if not self.request.user.is_staff:
            qs = qs.filter(user=self.request.user)
        return qs
