from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Follow

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username','email','is_streamer','is_staff','created_at')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Streaming', {'fields': ('display_name','avatar_url','bio','is_streamer','is_banned','ban_reason','banned_until','email_verified')}),
    )

admin.site.register(Follow)
