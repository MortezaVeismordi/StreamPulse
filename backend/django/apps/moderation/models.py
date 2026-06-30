from django.db import models
from django.conf import settings

class ModerationAction(models.Model):
    ACTION_TYPES = [('timeout','Timeout'),('ban','Ban'),('unban','Unban'),('delete_message','Delete Message')]
    target_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='moderation_targets')
    moderator_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='moderation_actions')
    stream = models.ForeignKey('streams.Stream', on_delete=models.CASCADE, null=True, blank=True)
    action_type = models.CharField(max_length=20, choices=ACTION_TYPES)
    reason = models.CharField(max_length=500, blank=True, null=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True, db_index=True)

class Report(models.Model):
    REASONS = [('harassment','Harassment'),('spam','Spam'),('inappropriate_content','Inappropriate Content'),('other','Other')]
    STATUS_CHOICES = [('pending','Pending'),('reviewed','Reviewed'),('resolved','Resolved'),('dismissed','Dismissed')]
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reports_made')
    target_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    stream = models.ForeignKey('streams.Stream', on_delete=models.CASCADE, null=True, blank=True)
    message = models.ForeignKey('chat.ChatMessage', on_delete=models.CASCADE, null=True, blank=True)
    reason = models.CharField(max_length=30, choices=REASONS)
    description = models.CharField(max_length=1000, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
