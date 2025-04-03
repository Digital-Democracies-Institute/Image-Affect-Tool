from django.contrib.auth.forms import UserCreationForm
from django import forms
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.models import User
from django.contrib.auth import login
from django.http import HttpResponseBadRequest
from .models import RegistrationToken
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
import json

class CustomUserCreationForm(UserCreationForm):
    request_reason = forms.CharField(widget=forms.Textarea, required=True, help_text="Please explain why you'd like to join the beta.")

    class Meta(UserCreationForm.Meta):
        fields = UserCreationForm.Meta.fields + ('email', 'request_reason')

def register(request):
    if request.method == 'POST':
        form = CustomUserCreationForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.is_active = False  # Set user as inactive by default
            user.save()
            messages.success(request, 'Your account has been created and is pending approval. We will notify you once it\'s activated.')
            return redirect('approval_pending')
    else:
        form = CustomUserCreationForm()
    return render(request, 'registration/register.html', {'form': form})

def approval_pending(request):
    return render(request, 'registration/approval_pending.html')

@csrf_exempt
def register_with_token(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST requests allowed"}, status=405)

    try:
        data = json.loads(request.body)  # Load JSON data from request
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    token_value = data.get("token")
    username = data.get("username")
    email = data.get("email")
    password1 = data.get("password")  # Match UserCreationForm field
    password2 = data.get("password")  # Duplicate to match Django's form
    request_reason = data.get("request_reason")
    if not token_value:
        return JsonResponse({"error": "Invalid or missing token"}, status=400)

    try:
        token = RegistrationToken.objects.get(token=token_value, used=False)
    except RegistrationToken.DoesNotExist:
        return JsonResponse({"error": "Invalid or expired token"}, status=400)

    # Create the user
    form = CustomUserCreationForm(data)
    if form.is_valid():
        user = form.save(commit=False)
        user.is_active = True  # Automatically activate user
        user.save()
        
        token.used = True
        token.save()

        return JsonResponse({"message": "User registered successfully", "username": user.username}, status=201)
    
    return JsonResponse({"error": form.errors}, status=400)