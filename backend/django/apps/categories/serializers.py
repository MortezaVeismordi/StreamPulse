from rest_framework import serializers
from .models import Category

class CategorySerializer(serializers.ModelSerializer):
    live_streams_count = serializers.SerializerMethodField()
    class Meta:
        model = Category
        fields = ['id','name','slug','description','image_url','is_active','live_streams_count']
    def get_live_streams_count(self, obj):
        # annotate in view for performance; fallback
        return getattr(obj, 'live_streams_count', 0)
