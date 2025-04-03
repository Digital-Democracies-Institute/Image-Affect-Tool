from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import RegistrationToken

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'is_active', 'date_joined', 'last_login')
    list_filter = ('is_active', 'is_staff', 'date_joined')
    actions = ['activate_users']

    def activate_users(self, request, queryset):
        queryset.update(is_active=True)
    activate_users.short_description = "Activate selected users"

class RegistrationTokenAdmin(admin.ModelAdmin):
    list_display = ('token', 'used')
    search_fields = ('token',)
    list_filter = ('used',)
    actions = ['generate_tokens']

    def generate_tokens(self, request, queryset):
        count = 5 # default generates 5 tokens
        tokens = [str(uuid.uuid4()) for _ in range(count)]

        # create tokens and mark them as initially inactive
        for token in tokens:
            RegistrationToken.objects.create(token=token, used=False)

        self.message_user(request, f'{count} tokens generated.')

    generate_tokens.short_description = "Generate new tokens"

admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)
admin.site.register(RegistrationToken, RegistrationTokenAdmin)
