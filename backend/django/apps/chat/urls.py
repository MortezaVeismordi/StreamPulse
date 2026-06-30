from django.urls import path
from .views import ChatHistoryView, EmoteListView

urlpatterns = [
    path('emotes/', EmoteListView.as_view()),
    # Chat history is mounted under /api/v1/streams/{id}/chat/ – see streams urls
]
