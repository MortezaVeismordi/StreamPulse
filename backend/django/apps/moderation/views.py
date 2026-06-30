from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import ModerationAction
from .serializers import ModerationActionSerializer
from apps.chat.models import ChatMessage
from django.contrib.auth import get_user_model

User = get_user_model()

class IsStreamerOrMod(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated

class TimeoutView(generics.CreateAPIView):
    serializer_class = ModerationActionSerializer
    permission_classes = [permissions.IsAuthenticated]
    def perform_create(self, serializer):
        serializer.save(action_type='timeout', moderator_user=self.request.user)

class BanView(generics.CreateAPIView):
    serializer_class = ModerationActionSerializer
    permission_classes = [permissions.IsAuthenticated]
    def perform_create(self, serializer):
        serializer.save(action_type='ban', moderator_user=self.request.user)

@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def unban_view(request, user_id):
    # user_id is actually username in spec – support both
    try:
        target = User.objects.get(username=user_id)
    except User.DoesNotExist:
        try:
            target = User.objects.get(id=user_id)
        except:
            return Response({'error': 'not found'}, status=404)
    ModerationAction.objects.create(
        target_user=target,
        moderator_user=request.user,
        action_type='unban'
    )
    return Response({'detail': 'unbanned'})

@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_message_view(request, message_id):
    msg = get_object_or_404(ChatMessage, id=message_id)
    msg.is_deleted = True
    msg.save(update_fields=['is_deleted'])
    ModerationAction.objects.create(
        target_user=msg.user if msg.user else request.user,
        moderator_user=request.user,
        action_type='delete_message',
        reason=f'message {message_id}'
    )
    return Response({'detail': 'deleted'})
