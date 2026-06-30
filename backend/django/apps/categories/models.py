from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)
    image_url = models.URLField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    class Meta:
        verbose_name_plural = 'categories'
        indexes = [models.Index(fields=['slug'])]
    def __str__(self):
        return self.name
