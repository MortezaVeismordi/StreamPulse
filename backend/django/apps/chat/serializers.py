from rest_framework import serializers
from .models import ChatMessage, Emote

class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id','stream','user','username','message','message_type','is_deleted','created_at']
        read_only_fields = ['id','created_at']

class EmoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emote
        fields = ['id','name','image_url','is_global']
