import json

import pytest
from django.urls import reverse
from django_scopes import scopes_disabled

from cookbook.helper.image_processing import is_file_type_allowed, is_video_file

STEP_DETAIL_URL = 'api:step-detail'
RECIPE_DETAIL_URL = 'api:recipe-detail'


@pytest.mark.parametrize("url, status, expected", [
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 200, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
    ['  https://vimeo.com/76979871  ', 200, 'https://vimeo.com/76979871'],
    ['', 200, None],
    [None, 200, None],
    ['javascript:alert(1)', 400, None],
    ['not a url', 400, None],
])
def test_step_video_url(url, status, expected, u1_s1, recipe_1_s1):
    with scopes_disabled():
        s = recipe_1_s1.steps.first()
    r = u1_s1.patch(reverse(STEP_DETAIL_URL, args={s.id}), {'video_url': url}, content_type='application/json')
    assert r.status_code == status
    if status == 200:
        assert json.loads(r.content)['video_url'] == expected


@pytest.mark.parametrize("url, status", [
    ['https://youtu.be/dQw4w9WgXcQ', 200],
    ['ftp://example.com/video.mp4', 400],
])
def test_recipe_video_url(url, status, u1_s1, recipe_1_s1):
    r = u1_s1.patch(reverse(RECIPE_DETAIL_URL, args={recipe_1_s1.id}), {'video_url': url}, content_type='application/json')
    assert r.status_code == status
    if status == 200:
        assert json.loads(r.content)['video_url'] == url
        r = u1_s1.get(reverse(RECIPE_DETAIL_URL, args={recipe_1_s1.id}))
        assert json.loads(r.content)['video_url'] == url


def test_video_file_types():
    assert is_video_file('cooking.MP4')
    assert is_video_file('cooking.webm')
    assert not is_video_file('cooking.pdf')
    assert not is_video_file(None)
    assert is_file_type_allowed('cooking.webm')
    assert not is_file_type_allowed('cooking.webm', image_only=True)
