import pytest
from rest_framework.test import APIClient
from common.factories import StreamFactory, VodFactory, CategoryFactory, UserFactory

@pytest.mark.django_db
def test_search_multi_type():
    StreamFactory(title='UniqueStreamXYZ', is_live=True)
    VodFactory(title='UniqueVodXYZ')
    CategoryFactory(name='UniqueCatXYZ', slug='uniquecatxyz')
    UserFactory(username='uniqueuserxyz')
    c = APIClient()
    r = c.get('/api/v1/search/?q=Unique&type=streams,vods,categories,users')
    assert r.status_code == 200
    assert 'streams' in r.data or 'vods' in r.data
