# Run with: python manage.py shell < scripts/seed.py
from apps.users.models import User, Follow
from apps.categories.models import Category
from apps.chat.models import Emote
from apps.streams.models import Stream
from django.utils import timezone

print("Seeding...")

cats = [
  ("Just Chatting", "just-chatting", "Talk with your community"),
  ("Gaming", "gaming", "Video games"),
  ("Music", "music", "Live music"),
  ("Art", "art", "Creative streams"),
  ("Tech", "tech", "Programming & tech"),
]
for name, slug, desc in cats:
    Category.objects.get_or_create(slug=slug, defaults={"name": name, "description": desc})

if not User.objects.filter(username="admin").exists():
    User.objects.create_superuser(email="admin@stream.test", username="admin", password="admin1234")
    print("Created admin / admin1234")
streamer, _ = User.objects.get_or_create(username="streamer", defaults={"email":"streamer@stream.test","is_streamer":True})
if not streamer.has_usable_password():
    streamer.set_password("streamer1234"); streamer.is_streamer=True; streamer.save()
    print("Created streamer / streamer1234")
viewer, _ = User.objects.get_or_create(username="viewer", defaults={"email":"viewer@stream.test"})
if not viewer.has_usable_password():
    viewer.set_password("viewer1234"); viewer.save()
    print("Created viewer / viewer1234")

# follow
Follow.objects.get_or_create(follower=viewer, following=streamer)

emotes = ["Kappa","Pog","LUL","OMEGALUL","PepeHands","MonkaS","EZ","FeelsGoodMan","Pepega","Sadge","Copium","HYPERS","GIGACHAD","KEKW","WeirdChamp","peepoHappy","PepeLaugh","5Head","monkaW","PauseChamp"]
for e in emotes:
    Emote.objects.get_or_create(name=e, defaults={"image_url": f"https://cdn.example/emotes/{e.lower()}.png", "is_global": True})

# test stream (not live by default, so SRS can set is_live)
gaming = Category.objects.filter(slug='gaming').first()
s, created = Stream.objects.get_or_create(
    streamer=streamer,
    title="Test Stream – Welcome to StreamPlatform",
    defaults={"description":"Test stream for development","category":gaming, "tags":["test","english"]}
)
if created:
    print(f"Created test stream {s.id} – stream_key={s.stream_key}")
    print(f"RTMP URL: rtmp://localhost:1935/live/{s.stream_key}")
else:
    print(f"Test stream exists – stream_key={s.stream_key}")

print("Seed complete.")
print("\nLogin accounts:")
print("  admin / admin1234")
print("  streamer / streamer1234")
print("  viewer / viewer1234")
