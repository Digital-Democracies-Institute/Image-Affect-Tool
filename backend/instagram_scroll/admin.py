from django.contrib import admin
from django.contrib.admin import helpers
from django.contrib.auth.admin import UserAdmin
from django.http import HttpResponseRedirect
from django.contrib.auth.models import User
from .models import RegistrationToken
from django.core.files.base import ContentFile
from django.utils.html import format_html
from django.conf import settings
from django.db.models import Sum
from .models import TaskMetadata
import qrcode
import qrcode.image.svg
from io import BytesIO

class TaskMetadataInline(admin.TabularInline):
    model = TaskMetadata
    extra = 0
    fields = ('task_id', 'status', 'file_size', 'created_at')
    readonly_fields = ('task_id', 'status', 'file_size', 'created_at')

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'is_active', 'date_joined', 'last_login', 'get_task_count')
    list_filter = ('is_active', 'is_staff', 'date_joined')
    actions = ['activate_users']
    inlines = [TaskMetadataInline]

    def activate_users(self, request, queryset):
        queryset.update(is_active=True)
    activate_users.short_description = "Activate selected users"

    def get_task_count(self, obj):
        return TaskMetadata.objects.filter(user=obj).count()
    get_task_count.short_description = "How many uploads?"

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

        # the model fills in a random UUID; give each new token its sign-up QR code
        for _ in range(count):
            token = RegistrationToken.objects.create()
            token.generate_qr_code()

        self.message_user(request, f'{count} tokens generated.')

    generate_tokens.short_description = "Generate new tokens"

    def changelist_view(self, request, extra_context=None):
        # "Generate new tokens" doesn't use the selected rows, so let it run with none selected
        # (Django otherwise refuses any action until at least one row is ticked)
        if (request.method == "POST" and request.POST.get("action") == "generate_tokens"
                and not request.POST.getlist(helpers.ACTION_CHECKBOX_NAME)
                and self.has_add_permission(request)):
            self.generate_tokens(request, RegistrationToken.objects.none())
            return HttpResponseRedirect(request.get_full_path())
        return super().changelist_view(request, extra_context)

class TaskMetadataAdmin(admin.ModelAdmin):
    list_display = ("task_id", "status", "created_at", "file_size", "user")
    search_fields = ("task_id", "user__username")
    list_filter = ("status",)

admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)
admin.site.register(TaskMetadata, TaskMetadataAdmin)
admin.site.register(RegistrationToken, RegistrationTokenAdmin)
