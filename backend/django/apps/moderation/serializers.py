from rest_framework import serializers
from django.utils import timezone
from datetime import timedelta
from .models import ModerationAction
from apps.chat.models import ChatMessage
from django.contrib.auth import get_user_model

User = get_user_model()

class ModerationActionSerializer(serializers.ModelSerializer):
    target_username = serializers.CharField(write_only=True)
    stream_id = serializers.UUIDField(required=False, allow_null=True)
    duration_seconds = serializers.IntegerField(required=False, allow_null=True)
    reason = serializers.CharField(required=False, allow_blank=True)
    class Meta:
        model = ModerationAction
        fields = ['id','target_username','action_type','reason','duration_seconds','stream_id','created_at']
        read_only_fields = ['id','created_at']
    def validate(self, attrs):
        username = attrs.pop('target_username')
        try:
            attrs['target_user'] = User.objects.get(username=username)
        except User.DoesNotExist:
            raise serializers.ValidationError('User not found')
        return attrs
    def create(self, validated_data):
        validated_data['moderator_user'] = self.context['request'].user
        stream_id = validated_data.pop('stream_id', None)
        if stream_id:
            from apps.streams.models import Stream
            try:
                validated_data['stream'] = Stream.objects.get(id=stream_id)
            except Stream.DoesNotExist:
                pass
        duration = validated_data.get('duration_seconds')
        if duration:
            validated_data['expires_at'] = timezone.now() + timedelta(seconds=duration)
        return super().create(validated_data)
