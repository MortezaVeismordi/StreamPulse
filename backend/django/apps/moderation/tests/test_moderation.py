import pytest
from rest_framework.test import APIClient
from common.factories import UserFactory, StreamFactory
from apps.chat.models import ChatMessage

@pytest.mark.django_db
def test_timeout_ban_unban():
    mod = UserFactory()
    target = UserFactory(username='badguy')
    stream = StreamFactory(streamer=mod)
    c = APIClient()
    login = c.post('/api/v1/auth/login/', {'email': mod.email, 'password': 'testpass123'}, format='json')
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    # timeout
    r = c.post('/api/v1/moderation/timeout/', {
        'target_username': 'badguy',
        'action_type': 'timeout',
        'duration_seconds': 60,
        'stream_id': str(stream.id)
    }, format='json')
    assert r.status_code in (200, 201)
    # ban
    r2 = c.post('/api/v1/moderation/ban/', {
        'target_username': 'badguy',
        'action_type': 'ban',
        'stream_id': str(stream.id)
    }, format='json')
    assert r2.status_code in (200, 201)
    # unban
    r3 = c.delete(f'/api/v1/moderation/ban/{target.username}/')
    assert r3.status_code == 200

@pytest.mark.django_db
def test_delete_chat_message():
    mod = UserFactory()
    stream = StreamFactory(streamer=mod)
    msg = ChatMessage.objects.create(stream=stream, username='troll', message='spam')
    c = APIClient()
    login = c.post('/api/v1/auth/login/', {'email': mod.email, 'password': 'testpass123'}, format='json')
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    r = c.delete(f'/api/v1/moderation/message/{msg.id}/')
    assert r.status_code == 200
    msg.refresh_from_db()
    assert msg.is_deleted is True
