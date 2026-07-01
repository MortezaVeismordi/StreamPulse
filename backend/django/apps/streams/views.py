from rest_framework import generics, permissions, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Q
from django.shortcuts import get_object_or_404
from .models import Stream, generate_stream_key
from .serializers import StreamListSerializer, StreamDetailSerializer, StreamCreateUpdateSerializer
from common.pagination import StandardResultsSetPagination
from common.realtime import publish_event

class StreamListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    pagination_class = StandardResultsSetPagination
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return StreamCreateUpdateSerializer
        return StreamListSerializer
    def perform_create(self, serializer):
        serializer.save(streamer=self.request.user)
    def get_queryset(self):
        qs = Stream.objects.filter(is_live=True).select_related('streamer','category')
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        tag = self.request.query_params.get('tag')
        if category:
            qs = qs.filter(category__slug=category)
        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(streamer__username__icontains=search))
        if tag:
            qs = qs.filter(tags__contains=[tag])
        sort = self.request.query_params.get('sort', 'viewers')
        if sort == 'newest':
            qs = qs.order_by('-started_at')
        else:
            qs = qs.order_by('-peak_viewers')
        return qs

class FeaturedStreamListView(generics.ListAPIView):
    serializer_class = StreamListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    queryset = Stream.objects.filter(is_live=True).select_related('streamer','category').order_by('-peak_viewers')[:10]

class StreamDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    queryset = Stream.objects.select_related('streamer','category')
    lookup_field = 'id'
    def get_serializer_class(self):
        if self.request.method in ['PATCH','PUT']:
            return StreamCreateUpdateSerializer
        return StreamDetailSerializer
    def perform_update(self, serializer):
        if serializer.instance.streamer != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Not your stream')
        serializer.save()

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def end_stream(request, pk):
    stream = get_object_or_404(Stream, pk=pk, streamer=request.user)
    stream.is_live = False
    stream.ended_at = timezone.now()
    stream.save(update_fields=['is_live','ended_at'])
    publish_event('stream:ended', stream_id=stream.id, payload={'streamId': str(stream.id)})
    return Response({'detail': 'stream ended'})

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def stream_key_view(request):
    stream = Stream.objects.filter(streamer=request.user).order_by('-created_at').first()
    if not stream:
        stream = Stream.objects.create(streamer=request.user, title=f"{request.user.username}'s stream")
    if request.method == 'POST':
        stream.stream_key = generate_stream_key()
        stream.save(update_fields=['stream_key'])
    return Response({
        'stream_key': stream.stream_key,
        'rtmp_url': stream.rtmp_url,
        'stream_id': str(stream.id)
    })

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def on_publish(request):
    stream_key = request.data.get('stream', '')
    try:
        stream = Stream.objects.select_related('streamer').get(stream_key=stream_key)
        stream.is_live = True
        stream.started_at = timezone.now()
        stream.save(update_fields=['is_live','started_at'])
        # Notify followers via Node
        publish_event('stream:go_live', stream_id=stream.id, payload={
            'streamerId': str(stream.streamer.id),
            'username': stream.streamer.username,
            'title': stream.title,
            'thumbnail': stream.thumbnail_url
        })
        return Response({'code': 0})
    except Stream.DoesNotExist:
        return Response({'code': 1}, status=403)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def on_unpublish(request):
    stream_key = request.data.get('stream', '')
    streams = Stream.objects.filter(stream_key=stream_key)
    stream_id = streams.first().id if streams.exists() else None
    streams.update(is_live=False, ended_at=timezone.now())
    if stream_id:
        publish_event('stream:ended', stream_id=stream_id, payload={'streamId': str(stream_id)})
    return Response({'code': 0})
