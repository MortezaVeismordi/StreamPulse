import os
import json
import requests
from django.conf import settings

NODE_PUBLISH_URL = os.getenv('NODE_PUBLISH_URL', 'http://node:3001/realtime/publish')
NODE_PUBLISH_SECRET = os.getenv('NODE_PUBLISH_SECRET', 'internal-publish-secret-change-me')

def publish_event(event_type: str, stream_id=None, user_id=None, payload=None):
    """Publish an event to Node.js realtime server for Socket.IO broadcast.
    Safe to call – fails silently if Node is unavailable (dev mode).
    """
    try:
        data = {
            'type': event_type,
            'streamId': str(stream_id) if stream_id else None,
            'userId': str(user_id) if user_id else None,
            'payload': payload or {}
        }
        requests.post(
            NODE_PUBLISH_URL,
            json=data,
            headers={'X-Publish-Secret': NODE_PUBLISH_SECRET, 'Content-Type': 'application/json'},
            timeout=0.5
        )
    except Exception:
        # Fail silently in dev – Node may not be running during tests
        pass
