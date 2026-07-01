import pytest
from rest_framework.test import APIClient
from common.factories import CategoryFactory, StreamFactory

@pytest.mark.django_db
def test_category_list():
    CategoryFactory.create_batch(3)
    c = APIClient()
    r = c.get('/api/v1/categories/')
    assert r.status_code == 200

@pytest.mark.django_db
def test_category_detail_and_streams():
    cat = CategoryFactory(slug='testcat')
    StreamFactory(category=cat, is_live=True)
    c = APIClient()
    r = c.get(f'/api/v1/categories/{cat.slug}/')
    assert r.status_code == 200
    assert r.data['slug'] == 'testcat'
    r2 = c.get(f'/api/v1/categories/{cat.slug}/streams/')
    assert r2.status_code == 200
