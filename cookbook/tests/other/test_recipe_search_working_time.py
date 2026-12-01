"""The quick filters "bis 20 Min." etc. filter on the working time, independent of the waiting time."""

import pytest
from django.urls import reverse
from django_scopes import scopes_disabled

from cookbook.tests.factories import RecipeFactory

pytestmark = pytest.mark.django_db


def test_working_time_lte_and_gte(u1_s1, space_1):
    with scopes_disabled():
        quick = RecipeFactory.create(space=space_1, working_time=15, waiting_time=120, keywords__count=0, steps__count=0)
        slow = RecipeFactory.create(space=space_1, working_time=60, waiting_time=0, keywords__count=0, steps__count=0)

    ids = {r['id'] for r in u1_s1.get(reverse('api:recipe-list') + '?working_time_lte=20').json()['results']}
    assert quick.id in ids and slow.id not in ids

    ids = {r['id'] for r in u1_s1.get(reverse('api:recipe-list') + '?working_time_gte=30').json()['results']}
    assert slow.id in ids and quick.id not in ids
