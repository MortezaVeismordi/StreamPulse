from rest_framework import generics, permissions
from django.db.models import F
from .models import Vod
from .serializers import VodListSerializer, VodDetailSerializer, VodUpdateSerializer

class VodListView(generics.ListAPIView):
    serializer_class = VodListSerializer
    permission_classes = [permissions.AllowAny]
    def get_queryset(self):
        qs = Vod.objects.filter(is_public=True, is_processed=True).select_related('streamer','category')
        user = self.request.query_params.get('user')
        category = self.request.query_params.get('category')
        if user:
            qs = qs.filter(streamer__username=user)
        if category:
            qs = qs.filter(category__slug=category)
        return qs.order_by('-created_at')

class VodDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Vod.objects.select_related('streamer','category')
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    def get_serializer_class(self):
        if self.request.method in ['PATCH','PUT']:
            return VodUpdateSerializer
        return VodDetailSerializer
    def retrieve(self, request, *args, **kwargs):
        obj = self.get_object()
        # increment view count
        Vod.objects.filter(pk=obj.pk).update(view_count=F('view_count')+1)
        return super().retrieve(request, *args, **kwargs)
    def perform_update(self, serializer):
        if serializer.instance.streamer != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        serializer.save()
    def perform_destroy(self, instance):
        if instance.streamer != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied()
        instance.delete()
