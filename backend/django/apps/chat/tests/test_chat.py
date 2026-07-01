import pytest
from rest_framework.test import APIClient
from common.factories import StreamFactory, ChatMessageFactory

@pytest.mark.django_db
def test_chat_history_cursor_pagination():
    stream = StreamFactory()
    # create 15 messages
    msgs = [ChatMessageFactory(stream=stream, message=f'msg {i}') for i in range(15)]
    c = APIClient()
    r = c.get(f'/api/v1/streams/{stream.id}/chat/?limit=5')
    assert r.status_code == 200
    assert 'results' in r.data
    assert len(r.data['results']) == 5
    assert r.data['next_cursor'] is not None
    # next page
    cursor = r.data['next_cursor']
    r2 = c.get(f'/api/v1/streams/{stream.id}/chat/?cursor={cursor}&limit=5')
    assert r2.status_code == 200
    assert len(r2.data['results']) == 5
