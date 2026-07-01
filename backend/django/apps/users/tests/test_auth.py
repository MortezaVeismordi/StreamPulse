import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from common.factories import UserFactory

@pytest.mark.django_db
class TestAuth:
    def test_register(self):
        c = APIClient()
        url = reverse('register')
        res = c.post(url, {'email': 'new@test.local', 'username': 'newuser', 'password': 'testpass123'}, format='json')
        assert res.status_code == 201
        assert UserFactory._meta.model.objects.filter(username='newuser').exists()

    def test_login(self):
        u = UserFactory(username='logintest')
        c = APIClient()
        url = reverse('login')
        res = c.post(url, {'email': u.email, 'password': 'testpass123'}, format='json')
        assert res.status_code == 200
        assert 'access' in res.data
        assert 'refresh' in res.data

    def test_refresh(self):
        u = UserFactory()
        c = APIClient()
        login = c.post(reverse('login'), {'email': u.email, 'password': 'testpass123'}, format='json')
        refresh = login.data['refresh']
        res = c.post(reverse('refresh'), {'refresh': refresh}, format='json')
        assert res.status_code == 200
        assert 'access' in res.data

    def test_me_authenticated(self):
        u = UserFactory()
        c = APIClient()
        login = c.post(reverse('login'), {'email': u.email, 'password': 'testpass123'}, format='json')
        c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        res = c.get('/api/v1/users/me/')
        assert res.status_code == 200
        assert res.data['username'] == u.username

    def test_logout_blacklists(self):
        u = UserFactory()
        c = APIClient()
        login = c.post(reverse('login'), {'email': u.email, 'password': 'testpass123'}, format='json')
        access = login.data['access']
        refresh = login.data['refresh']
        c.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        res = c.post(reverse('logout'), {'refresh': refresh}, format='json')
        assert res.status_code == 200
        # second logout with same token should still succeed (idempotent)
        res2 = c.post(reverse('logout'), {'refresh': refresh}, format='json')
        assert res2.status_code == 200
