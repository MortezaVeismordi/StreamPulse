from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Follow

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
        fields = ('email', 'username', 'password')
    def validate_username(self, v):
        if not v.replace('_','').isalnum() or not (3 <= len(v) <= 25):
            raise serializers.ValidationError('Username must be alphanumeric + underscore, 3-25 chars')
        return v
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class UserSerializer(serializers.ModelSerializer):
    followers_count = serializers.SerializerMethodField()
    following_count = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ('id','username','email','display_name','avatar_url','bio','is_streamer','created_at','followers_count','following_count')
        read_only_fields = ('id','email','created_at','followers_count','following_count')
    def get_followers_count(self, obj):
        return obj.followers_set.count()
    def get_following_count(self, obj):
        return obj.following_set.count()

class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('display_name','avatar_url','bio')

class FollowSerializer(serializers.ModelSerializer):
    follower_username = serializers.CharField(source='follower.username', read_only=True)
    following_username = serializers.CharField(source='following.username', read_only=True)
    class Meta:
        model = Follow
        fields = ('id','follower','following','follower_username','following_username','created_at')
        read_only_fields = ('follower',)
