from rest_framework import serializers
from .models import Stream, generate_stream_key
from apps.categories.serializers import CategorySerializer

class StreamListSerializer(serializers.ModelSerializer):
    streamer_username = serializers.CharField(source='streamer.username', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    viewer_count = serializers.SerializerMethodField()
    class Meta:
        model = Stream
        fields = ['id','title','streamer','streamer_username','category','category_name','thumbnail_url','is_live','started_at','viewer_count','tags']
    def get_viewer_count(self, obj):
        return obj.peak_viewers

class StreamDetailSerializer(serializers.ModelSerializer):
    streamer_username = serializers.CharField(source='streamer.username', read_only=True)
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    rtmp_url = serializers.ReadOnlyField()
    hls_playlist_url = serializers.ReadOnlyField()
    class Meta:
        model = Stream
        fields = ['id','streamer','streamer_username','title','description','category','category_id','tags','thumbnail_url','stream_key','is_live','started_at','ended_at','peak_viewers','total_views','rtmp_url','hls_playlist_url','created_at']
        read_only_fields = ['id','streamer','stream_key','is_live','started_at','ended_at','peak_viewers','total_views','created_at']

class StreamCreateUpdateSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(read_only=True)
    stream_key = serializers.CharField(read_only=True)
    rtmp_url = serializers.ReadOnlyField()
    hls_playlist_url = serializers.ReadOnlyField()
    class Meta:
        model = Stream
        fields = ['id','title','description','category','tags','thumbnail_url','stream_key','rtmp_url','hls_playlist_url']
