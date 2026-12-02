from django.contrib.auth.forms import UserCreationForm
from django import forms
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.models import User
from django.contrib.auth import login
from django.http import HttpResponseBadRequest
from django.core.exceptions import ValidationError
from .models import RegistrationToken
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
import json

class CustomUserCreationForm(UserCreationForm):
    request_reason = forms.CharField(
        widget=forms.Textarea,
        required=True,
        help_text="Please explain why you'd like to join the beta."
    )

    class Meta(UserCreationForm.Meta):
        fields = UserCreationForm.Meta.fields + ('email', 'request_reason')

    # def save(self, commit=True, activate=False):
    #     user = super().save(commit=False)
    #     user.email = self.cleaned_data.get("email")
    #     user.is_active = activate
    #     if commit:
    #         user.save()
    #     return user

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

def register_with_token(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST requests allowed"}, status=405)

    try:
        data = json.loads(request.body)  # Load JSON data from request
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    token_value = data.get("token")
    if not token_value:
        return JsonResponse({"error": "Invalid or missing token"}, status=400)

    try:
        token = RegistrationToken.objects.get(token=token_value)
        if not token.is_valid():
            return JsonResponse({"error": "Token is invalid, expired, or revoked"}, status=400)
    except (RegistrationToken.DoesNotExist, ValidationError):  # ValidationError: not a UUID
        return JsonResponse({"error": "Invalid or expired token"}, status=400)

    form_data = {
        "username": data.get("username"),
        "email": data.get("email"),
        "password1": data.get("password"),  # Match UserCreationForm field
        "password2": data.get("password"),  # Duplicate to match Django's form
        "request_reason": data.get("request_reason"),

    }

    # Create the user
    form = CustomUserCreationForm(form_data)
    if form.is_valid():
        user = form.save(commit=False)
        user.is_active = True  # a valid token approves the account straight away
        user.save()

        # is_valid() compares times_used with usage_limit, so counting the use is enough
        token.times_used += 1
        token.used_by.add(user)
        token.save()

        login(request, user)

        return JsonResponse({"message": "User registered successfully", "username": user.username}, status=201)

    return JsonResponse({"error": form.errors}, status=400)
