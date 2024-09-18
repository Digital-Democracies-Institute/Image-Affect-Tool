from django.contrib.auth.forms import UserCreationForm
from django import forms
from django.shortcuts import render, redirect
from django.contrib import messages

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