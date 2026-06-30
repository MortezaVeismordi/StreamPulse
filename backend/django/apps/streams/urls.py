from django.urls import path
from . import views
from apps.chat.views import ChatHistoryView

urlpatterns = [
    path('', views.StreamListCreateView.as_view(), name='stream-list'),
    path('featured/', views.FeaturedStreamListView.as_view(), name='stream-featured'),
    path('stream-key/', views.stream_key_view, name='stream-key'),
    path('<uuid:id>/', views.StreamDetailView.as_view(), name='stream-detail'),
    path('<uuid:pk>/end/', views.end_stream, name='stream-end'),
    path('<uuid:stream_id>/chat/', ChatHistoryView.as_view(), name='stream-chat'),
    # legacy
    path('create/', views.StreamListCreateView.as_view()),
    path('hook/on_publish/', views.on_publish),
    path('hook/on_unpublish/', views.on_unpublish),
]
