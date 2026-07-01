import pytest
from rest_framework.test import APIClient
from common.factories import StreamerFactory, StreamFactory, CategoryFactory

@pytest.mark.django_db
def test_stream_list():
    StreamFactory(is_live=True)
    StreamFactory(is_live=True)
    c = APIClient()
    r = c.get('/api/v1/streams/')
    assert r.status_code == 200
    data = r.data.get('results', r.data)
    assert len(data) >= 2

@pytest.mark.django_db
def test_stream_create_update_end():
    user = StreamerFactory()
    cat = CategoryFactory()
    c = APIClient()
    login = c.post('/api/v1/auth/login/', {'email': user.email, 'password': 'testpass123'}, format='json')
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    # create
    r = c.post('/api/v1/streams/', {'title': 'My Stream', 'category': cat.id, 'tags': ['test']}, format='json')
    assert r.status_code in (200, 201)
    stream_id = r.data['id']
    assert 'stream_key' in r.data
    # update
    r2 = c.patch(f'/api/v1/streams/{stream_id}/', {'title': 'Updated'}, format='json')
    assert r2.status_code == 200
    # end
    r3 = c.post(f'/api/v1/streams/{stream_id}/end/')
    assert r3.status_code == 200

@pytest.mark.django_db
def test_stream_key_get_reset():
    user = StreamerFactory()
    c = APIClient()
    login = c.post('/api/v1/auth/login/', {'email': user.email, 'password': 'testpass123'}, format='json')
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    r1 = c.get('/api/v1/streams/stream-key/')
    assert r1.status_code == 200
    assert 'stream_key' in r1.data
    key1 = r1.data['stream_key']
    r2 = c.post('/api/v1/streams/stream-key/', {}, format='json')
    assert r2.status_code == 200
    key2 = r2.data['stream_key']
    assert key1 != key2

@pytest.mark.django_db
def test_featured_streams():
    c = APIClient()
    r = c.get('/api/v1/streams/featured/')
    assert r.status_code == 200
