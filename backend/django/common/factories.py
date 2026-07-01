import factory
from django.contrib.auth import get_user_model
from apps.categories.models import Category
from apps.streams.models import Stream
from apps.vods.models import Vod
from apps.chat.models import ChatMessage, Emote

User = get_user_model()

class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        django_get_or_create = ('username',)
    username = factory.Sequence(lambda n: f'user{n}')
    email = factory.LazyAttribute(lambda o: f'{o.username}@test.local')
    password = factory.PostGenerationMethodCall('set_password', 'testpass123')
    is_streamer = False

class StreamerFactory(UserFactory):
    is_streamer = True
    username = factory.Sequence(lambda n: f'streamer{n}')

class CategoryFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Category
    name = factory.Sequence(lambda n: f'Category {n}')
    slug = factory.Sequence(lambda n: f'category-{n}')
    description = 'Test category'
    is_active = True

class StreamFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Stream
    streamer = factory.SubFactory(StreamerFactory)
    title = factory.Sequence(lambda n: f'Test Stream {n}')
    description = 'A test stream'
    category = factory.SubFactory(CategoryFactory)
    tags = factory.LazyFunction(list)
    is_live = False

class VodFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Vod
    streamer = factory.SubFactory(StreamerFactory)
    title = factory.Sequence(lambda n: f'Test VOD {n}')
    video_url = 'http://minio:9000/streams/test.mp4'
    duration_seconds = 3600
    file_size_bytes = 1024*1024*100
    is_processed = True
    is_public = True

class ChatMessageFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ChatMessage
    stream = factory.SubFactory(StreamFactory)
    user = None
    username = factory.Sequence(lambda n: f'viewer{n}')
    message = factory.Faker('sentence')
    message_type = 'text'
    is_deleted = False

class EmoteFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Emote
    name = factory.Sequence(lambda n: f'Emote{n}')
    image_url = 'http://example.com/emote.png'
    is_global = True
    is_active = True
