"""Fork "Planen": waiting time per step and the last cooked date in the recipe list."""

import pytest
from django.contrib import auth
from django.urls import reverse
from django_scopes import scopes_disabled

from cookbook.models import CookLog
from cookbook.tests.factories import RecipeFactory

pytestmark = pytest.mark.django_db


def test_step_waiting_time_roundtrip(u1_s1, space_1):
    with scopes_disabled():
        recipe = RecipeFactory.create(space=space_1, created_by=auth.get_user(u1_s1), steps__count=1, keywords__count=0)
        step = recipe.steps.first()

    url = reverse('api:step-detail', args=[step.id])
    assert u1_s1.get(url).json()['waiting_time'] == 0
    r = u1_s1.patch(url, {'waiting_time': 25}, content_type='application/json')
    assert r.status_code == 200
    with scopes_disabled():
        step.refresh_from_db()
    assert step.waiting_time == 25


def test_recipe_list_reports_last_cooked(u1_s1, space_1):
    with scopes_disabled():
        user = auth.get_user(u1_s1)
        recipe = RecipeFactory.create(space=space_1, created_by=user, steps__count=0, keywords__count=0)
        CookLog.objects.create(recipe=recipe, created_by=user, space=space_1, servings=2)

    results = u1_s1.get(reverse('api:recipe-list') + '?sort_order=-lastcooked').json()['results']
    entry = next(r for r in results if r['id'] == recipe.id)
    assert entry['last_cooked'] is not None
