from rest_framework import generics, permissions
from django.db.models import Count, Q
from .models import Category
from .serializers import CategorySerializer
from apps.streams.serializers import StreamListSerializer
from apps.streams.models import Stream
from common.pagination import StandardResultsSetPagination

class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = StandardResultsSetPagination
    queryset = Category.objects.filter(is_active=True).annotate(
        live_streams_count=Count('stream', filter=Q(stream__is_live=True))
    ).order_by('name')

class CategoryDetailView(generics.RetrieveAPIView):
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
    queryset = Category.objects.filter(is_active=True)

class CategoryStreamsView(generics.ListAPIView):
    serializer_class = StreamListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = StandardResultsSetPagination
    def get_queryset(self):
        slug = self.kwargs['slug']
        return Stream.objects.filter(is_live=True, category__slug=slug).select_related('streamer','category').order_by('-started_at')
