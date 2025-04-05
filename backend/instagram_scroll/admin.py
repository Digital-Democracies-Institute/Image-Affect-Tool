from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import RegistrationToken
from django.core.files.base import ContentFile
from django.utils.html import format_html
from django.conf import settings
import qrcode
import qrcode.image.svg
from io import BytesIO

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'is_active', 'date_joined', 'last_login')
    list_filter = ('is_active', 'is_staff', 'date_joined')
    actions = ['activate_users']

    def activate_users(self, request, queryset):
        queryset.update(is_active=True)
    activate_users.short_description = "Activate selected users"

class RegistrationTokenAdmin(admin.ModelAdmin):
    list_display = ('token', 'usage_limit', 'times_used', 'revoked', 'expires_at', 'is_valid_display', 'qr_code_preview')
    readonly_fields = ('used_by', 'qr_code_preview')
    filter_horizontal = ("used_by",)
    search_fields = ('token',)
    actions = ['generate_tokens']

    def is_valid_display(self, obj):
        return obj.is_valid()
    is_valid_display.boolean = True
    is_valid_display.short_description = "Valid?"


    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if not obj.qr_code_image:
            obj.generate_qr_code()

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
