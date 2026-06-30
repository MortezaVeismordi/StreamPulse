from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import ChatMessage, Emote
from .serializers import ChatMessageSerializer, EmoteSerializer
from apps.streams.models import Stream

class ChatHistoryView(APIView):
    permission_classes = [permissions.AllowAny]
    def get(self, request, stream_id):
        stream = get_object_or_404(Stream, id=stream_id)
        cursor = request.query_params.get('cursor')
        limit = min(int(request.query_params.get('limit', 100)), 200)
        qs = ChatMessage.objects.filter(stream=stream, is_deleted=False).order_by('-created_at')
        if cursor:
            try:
                qs = qs.filter(id__lt=int(cursor))
            except: pass
        messages = list(qs[:limit])
        data = ChatMessageSerializer(messages, many=True).data
        next_cursor = messages[-1].id if messages else None
        return Response({'results': data, 'next_cursor': next_cursor})

class EmoteListView(generics.ListAPIView):
    serializer_class = EmoteSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Emote.objects.filter(is_active=True, is_global=True)
