import pytest
from rest_framework.test import APIClient
from common.factories import UserFactory, StreamerFactory

@pytest.mark.django_db
def test_follow_unfollow_toggle():
    follower = UserFactory()
    target = StreamerFactory()
    c = APIClient()
    # login
    login = c.post('/api/v1/auth/login/', {'email': follower.email, 'password': 'testpass123'}, format='json')
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    url = f'/api/v1/users/{target.username}/follow/'
    # follow
    r1 = c.post(url)
    assert r1.status_code == 200
    assert r1.data['following'] is True
    # unfollow
    r2 = c.post(url)
    assert r2.status_code == 200
    assert r2.data['following'] is False

@pytest.mark.django_db
def test_followers_following_lists():
    u1 = UserFactory()
    u2 = UserFactory()
    from apps.users.models import Follow
    Follow.objects.create(follower=u1, following=u2)
    c = APIClient()
    r = c.get(f'/api/v1/users/{u2.username}/followers/')
    assert r.status_code == 200
    r2 = c.get(f'/api/v1/users/{u1.username}/following/')
    assert r2.status_code == 200
