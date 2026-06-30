import uuid
from django.db import models
from django.conf import settings

class Vod(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    stream = models.ForeignKey('streams.Stream', on_delete=models.SET_NULL, null=True, blank=True)
    streamer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='vods')
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    category = models.ForeignKey('categories.Category', on_delete=models.SET_NULL, null=True, blank=True)
    video_url = models.URLField(max_length=500)
    thumbnail_url = models.URLField(blank=True, null=True)
    duration_seconds = models.IntegerField(default=0)
    file_size_bytes = models.BigIntegerField(default=0)
    view_count = models.IntegerField(default=0)
    is_processed = models.BooleanField(default=False)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        indexes = [models.Index(fields=['streamer', '-created_at']), models.Index(fields=['-created_at'])]
