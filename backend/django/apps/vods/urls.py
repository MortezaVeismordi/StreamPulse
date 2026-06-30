from django.urls import path
from .views import VodListView, VodDetailView

urlpatterns = [
    path('', VodListView.as_view()),
    path('<uuid:pk>/', VodDetailView.as_view()),
]
