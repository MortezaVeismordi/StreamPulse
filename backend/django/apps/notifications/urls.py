from django.urls import path
from .views import NotificationListView, mark_read

urlpatterns = [
    path('', NotificationListView.as_view()),
    path('mark-read/', mark_read),
    path('<uuid:pk>/read/', mark_read),
]
