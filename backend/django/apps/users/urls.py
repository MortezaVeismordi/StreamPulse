from django.urls import path
from .views import MeView, UserDetailView, follow_toggle, FollowersListView, FollowingListView

urlpatterns = [
    path('me/', MeView.as_view()),
    path('<str:username>/', UserDetailView.as_view()),
    path('<str:username>/follow/', follow_toggle),
    path('<str:username>/followers/', FollowersListView.as_view()),
    path('<str:username>/following/', FollowingListView.as_view()),
]
