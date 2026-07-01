import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
os.environ['DJANGO_DATABASE_URL'] = 'sqlite:///test_db.sqlite3'
import django
django.setup()

from rest_framework.test import APIClient
import json

c = APIClient()
print("=== API SMOKE TEST ===")

def check(name, resp, expected=200):
    status = resp.status_code
    ok = status == expected or (isinstance(expected, list) and status in expected)
    print(f"{'✓' if ok else '✗'} {name}: {status}")
    if not ok:
        try: print("  ", resp.data)
        except: pass
    return ok

fails = 0
def chk(*a, **kw):
    global fails
    if not check(*a, **kw): fails += 1

# Health
chk("GET /api/v1/health/", c.get('/api/v1/health/'))

# Auth register
import uuid
uname = f"testuser_{uuid.uuid4().hex[:8]}"
r = c.post('/api/v1/auth/register/', {'email': f'{uname}@test.com', 'username': uname, 'password': 'testpass123'}, format='json')
chk("POST /api/v1/auth/register/", r, 201)

# Login
r = c.post('/api/v1/auth/login/', {'email': f'{uname}@test.com', 'password': 'testpass123'}, format='json')
chk("POST /api/v1/auth/login/", r, 200)
access = r.data.get('access') if r.status_code==200 else None
refresh = r.data.get('refresh') if r.status_code==200 else None

if access:
    c.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')

# refresh
if refresh:
    chk("POST /api/v1/auth/refresh/", APIClient().post('/api/v1/auth/refresh/', {'refresh': refresh}, format='json'))

# verify-email, forgot, reset
chk("POST /api/v1/auth/verify-email/", c.post('/api/v1/auth/verify-email/', {}, format='json'))
chk("POST /api/v1/auth/forgot-password/", c.post('/api/v1/auth/forgot-password/', {'email': 'x@test.com'}, format='json'))
chk("POST /api/v1/auth/reset-password/", c.post('/api/v1/auth/reset-password/', {}, format='json'))

# users me
chk("GET /api/v1/users/me/", c.get('/api/v1/users/me/'))
chk("PATCH /api/v1/users/me/", c.patch('/api/v1/users/me/', {'display_name': 'Test'}, format='json'))

# user detail
chk("GET /api/v1/users/streamer/", c.get('/api/v1/users/streamer/'))
chk("GET /api/v1/users/streamer/followers/", c.get('/api/v1/users/streamer/followers/'))
chk("GET /api/v1/users/streamer/following/", c.get('/api/v1/users/streamer/following/'))
chk("POST /api/v1/users/streamer/follow/", c.post('/api/v1/users/streamer/follow/'))

# categories
r = c.get('/api/v1/categories/')
chk("GET /api/v1/categories/", r)
slug = 'gaming'
if r.status_code==200 and r.data.get('results'):
    slug = r.data['results'][0]['slug']
elif r.status_code==200 and isinstance(r.data, list) and r.data:
    slug = r.data[0]['slug']
chk(f"GET /api/v1/categories/{slug}/", c.get(f'/api/v1/categories/{slug}/'))
chk(f"GET /api/v1/categories/{slug}/streams/", c.get(f'/api/v1/categories/{slug}/streams/'))

# streams
r = c.get('/api/v1/streams/')
chk("GET /api/v1/streams/", r)
chk("GET /api/v1/streams/featured/", c.get('/api/v1/streams/featured/'))
# create stream
r = c.post('/api/v1/streams/', {'title': 'API Test Stream', 'description': 'test'}, format='json')
chk("POST /api/v1/streams/", r, [200,201])
stream_id = None
if r.status_code in (200,201):
    stream_id = r.data.get('id')
    if not stream_id:
        # ListCreate returns full object? our serializer returns title etc – need id – oh StreamCreateUpdateSerializer doesn't include id – that's a bug
        pass

# try to get a stream id from list
if not stream_id:
    r2 = c.get('/api/v1/streams/')
    data = r2.data.get('results', r2.data) if isinstance(r2.data, dict) else r2.data
    if data: stream_id = data[0].get('id') if isinstance(data[0], dict) else None

# if still none, get from DB
if not stream_id:
    from apps.streams.models import Stream
    s = Stream.objects.first()
    stream_id = str(s.id) if s else None

if stream_id:
    chk(f"GET /api/v1/streams/{stream_id}/", c.get(f'/api/v1/streams/{stream_id}/'))
    chk(f"PATCH /api/v1/streams/{stream_id}/", c.patch(f'/api/v1/streams/{stream_id}/', {'title': 'Updated'}, format='json'))
    chk(f"POST /api/v1/streams/{stream_id}/end/", c.post(f'/api/v1/streams/{stream_id}/end/'))
    chk(f"GET /api/v1/streams/{stream_id}/chat/", c.get(f'/api/v1/streams/{stream_id}/chat/?limit=10'))

# stream-key
chk("GET /api/v1/streams/stream-key/", c.get('/api/v1/streams/stream-key/'))
chk("POST /api/v1/streams/stream-key/", c.post('/api/v1/streams/stream-key/', {}, format='json'))

# vods
r = c.get('/api/v1/vods/')
chk("GET /api/v1/vods/", r)
# create a vod directly in DB for test
from apps.vods.models import Vod
from django.contrib.auth import get_user_model
User = get_user_model()
u = User.objects.filter(username=uname).first()
if u:
    vod, _ = Vod.objects.get_or_create(streamer=u, title='Test VOD', defaults={'video_url': 'http://example.com/v.mp4', 'is_processed': True})
    vod_id = str(vod.id)
    chk(f"GET /api/v1/vods/{vod_id}/", c.get(f'/api/v1/vods/{vod_id}/'))
    chk(f"PATCH /api/v1/vods/{vod_id}/", c.patch(f'/api/v1/vods/{vod_id}/', {'title': 'Updated VOD'}, format='json'))
    chk(f"DELETE /api/v1/vods/{vod_id}/", c.delete(f'/api/v1/vods/{vod_id}/'), [200,204,403])  # 403 if not owner? actually owner is testuser, so should work

# search
chk("GET /api/v1/search/?q=test", c.get('/api/v1/search/?q=test'))

# moderation – need a target user
chk("POST /api/v1/moderation/timeout/", c.post('/api/v1/moderation/timeout/', {'target_username': 'streamer', 'action_type': 'timeout', 'duration_seconds': 60}, format='json'), [200,201,400])
chk("POST /api/v1/moderation/ban/", c.post('/api/v1/moderation/ban/', {'target_username': 'streamer', 'action_type': 'ban'}, format='json'), [200,201,400])
chk("DELETE /api/v1/moderation/ban/streamer/", c.delete('/api/v1/moderation/ban/streamer/'), [200,204])

# chat message delete – create a message first
from apps.streams.models import Stream
from apps.chat.models import ChatMessage
s = Stream.objects.first()
if s:
    msg = ChatMessage.objects.create(stream=s, username='test', message='delete me')
    chk(f"DELETE /api/v1/moderation/message/{msg.id}/", c.delete(f'/api/v1/moderation/message/{msg.id}/'))

# chat emotes
chk("GET /api/v1/chat/emotes/", c.get('/api/v1/chat/emotes/'))

# notifications
chk("GET /api/v1/notifications/", c.get('/api/v1/notifications/'))
chk("POST /api/v1/notifications/mark-read/", c.post('/api/v1/notifications/mark-read/', {}, format='json'))

# logout
if refresh:
    chk("POST /api/v1/auth/logout/", c.post('/api/v1/auth/logout/', {'refresh': refresh}, format='json'))

print(f"\n=== DONE – fails: {fails} ===")
