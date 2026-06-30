from django.urls import path
from .views import CategoryListView, CategoryDetailView, CategoryStreamsView

urlpatterns = [
    path('', CategoryListView.as_view()),
    path('<slug:slug>/', CategoryDetailView.as_view()),
    path('<slug:slug>/streams/', CategoryStreamsView.as_view()),
]
