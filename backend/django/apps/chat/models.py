from django.db import models
from django.conf import settings

class ChatMessage(models.Model):
    MESSAGE_TYPES = [('text','Text'),('command','Command'),('system','System'),('sub','Subscription'),('gift','Gift')]
    stream = models.ForeignKey('streams.Stream', on_delete=models.CASCADE, related_name='chat_messages')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    username = models.CharField(max_length=25)
    message = models.CharField(max_length=500)
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPES, default='text')
    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    class Meta:
        indexes = [models.Index(fields=['stream', '-created_at'])]
        ordering = ['-created_at']

class Emote(models.Model):
    name = models.CharField(max_length=30, unique=True)
    image_url = models.URLField()
    uploader = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    is_global = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
