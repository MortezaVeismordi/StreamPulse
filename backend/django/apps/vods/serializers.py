from rest_framework import serializers
from .models import Vod

class VodListSerializer(serializers.ModelSerializer):
    streamer_username = serializers.CharField(source='streamer.username', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True, allow_null=True)
    class Meta:
        model = Vod
        fields = ['id','title','streamer','streamer_username','category_name','thumbnail_url','duration_seconds','view_count','created_at','is_public']

class VodDetailSerializer(serializers.ModelSerializer):
    streamer_username = serializers.CharField(source='streamer.username', read_only=True)
    class Meta:
        model = Vod
        fields = ['id','title','description','streamer','streamer_username','category','video_url','thumbnail_url','duration_seconds','file_size_bytes','view_count','is_processed','is_public','created_at']
        read_only_fields = ['streamer','video_url','duration_seconds','file_size_bytes','view_count','is_processed']

class VodUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vod
        fields = ['title','description','is_public']
