from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.db.models import Q
from apps.streams.models import Stream
from apps.vods.models import Vod
from apps.categories.models import Category
from django.contrib.auth import get_user_model
from apps.streams.serializers import StreamListSerializer
from apps.vods.serializers import VodListSerializer
from apps.categories.serializers import CategorySerializer
from apps.users.serializers import UserSerializer

User = get_user_model()

@api_view(['GET'])
@permission_classes([AllowAny])
def search_view(request):
    q = request.query_params.get('q', '').strip()
    types_param = request.query_params.get('type', 'streams,vods,categories,users')
    types = [t.strip() for t in types_param.split(',')]
    result = {}
    if not q:
        return Response(result)
    if 'streams' in types:
        streams = Stream.objects.filter(is_live=True).filter(Q(title__icontains=q) | Q(streamer__username__icontains=q))[:20]
        result['streams'] = StreamListSerializer(streams, many=True).data
    if 'vods' in types:
        vods = Vod.objects.filter(is_public=True, title__icontains=q)[:20]
        result['vods'] = VodListSerializer(vods, many=True).data
    if 'categories' in types:
        cats = Category.objects.filter(name__icontains=q, is_active=True)[:20]
        result['categories'] = CategorySerializer(cats, many=True).data
    if 'users' in types:
        users = User.objects.filter(username__icontains=q)[:20]
        result['users'] = UserSerializer(users, many=True).data
    return Response(result)
