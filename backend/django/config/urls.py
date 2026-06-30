from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def health(request):
    return JsonResponse({"status": "ok", "service": "django"})

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/health/', health),
    path('api/v1/auth/', include('apps.users.urls_auth')),
    path('api/v1/users/', include('apps.users.urls')),
    path('api/v1/categories/', include('apps.categories.urls')),
    path('api/v1/streams/', include('apps.streams.urls')),
    path('api/v1/vods/', include('apps.vods.urls')),
    path('api/v1/chat/', include('apps.chat.urls')),
    path('api/v1/moderation/', include('apps.moderation.urls')),
    path('api/v1/search/', include('apps.search.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
]
