from django.urls import path
from .views import TimeoutView, BanView, unban_view, delete_message_view

urlpatterns = [
    path('timeout/', TimeoutView.as_view()),
    path('ban/', BanView.as_view()),
    path('ban/<str:user_id>/', unban_view),
    path('message/<int:message_id>/', delete_message_view),
]
