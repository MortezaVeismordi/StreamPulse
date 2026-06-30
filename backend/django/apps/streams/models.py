import uuid, secrets
from django.db import models
from django.conf import settings

def generate_stream_key():
    return secrets.token_hex(16)

class Stream(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    streamer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='streams')
    title = models.CharField(max_length=100)
    description = models.TextField(max_length=2000, blank=True, null=True)
    category = models.ForeignKey('categories.Category', on_delete=models.SET_NULL, null=True, blank=True)
    tags = models.JSONField(default=list, blank=True)
    thumbnail_url = models.URLField(blank=True, null=True)
    stream_key = models.CharField(max_length=64, unique=True, default=generate_stream_key)
    is_live = models.BooleanField(default=False, db_index=True)
    started_at = models.DateTimeField(null=True, blank=True, db_index=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    peak_viewers = models.IntegerField(default=0)
    average_viewers = models.IntegerField(default=0)
    total_views = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        indexes = [models.Index(fields=['is_live', '-started_at']), models.Index(fields=['streamer', '-created_at'])]
    @property
    def rtmp_url(self):
        return "rtmp://localhost:1935/live"
    @property
    def hls_playlist_url(self):
        return f"/live/{self.stream_key}.m3u8"
