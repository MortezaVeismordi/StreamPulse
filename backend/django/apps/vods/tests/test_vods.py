import pytest
from rest_framework.test import APIClient
from common.factories import VodFactory, StreamerFactory

@pytest.mark.django_db
def test_vod_list_and_detail():
    v = VodFactory()
    c = APIClient()
    r = c.get('/api/v1/vods/')
    assert r.status_code == 200
    r2 = c.get(f"/api/v1/vods/{v.id}/")
    assert r2.status_code == 200
    assert r2.data['id'] == str(v.id)

@pytest.mark.django_db
def test_vod_update_delete_owner_only():
    owner = StreamerFactory()
    other = StreamerFactory()
    vod = VodFactory(streamer=owner)
    c = APIClient()
    # login as owner
    login = c.post('/api/v1/auth/login/', {'email': owner.email, 'password': 'testpass123'}, format='json')
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    r = c.patch(f'/api/v1/vods/{vod.id}/', {'title': 'New Title'}, format='json')
    assert r.status_code == 200
    # delete
    r2 = c.delete(f'/api/v1/vods/{vod.id}/')
    assert r2.status_code in (200, 204, 202)
    # other user cannot delete
    vod2 = VodFactory(streamer=owner)
    c2 = APIClient()
    login2 = c2.post('/api/v1/auth/login/', {'email': other.email, 'password': 'testpass123'}, format='json')
    c2.credentials(HTTP_AUTHORIZATION=f"Bearer {login2.data['access']}")
    r3 = c2.delete(f'/api/v1/vods/{vod2.id}/')
    assert r3.status_code == 403
