import pytest

from cookbook.templatetags.custom_tags import markdown


@pytest.mark.parametrize('payload', [
    '<style>body{display:none}</style>',
    '<style>@import url(https://evil.example/x.css);</style>',
    '<STYLE type="text/css">.a{background:url(//evil.example/p.png)}</STYLE>',
    'Text <style>p{color:red}</style> danach',
])
def test_markdown_drops_style_elements(payload):
    rendered = markdown(payload)
    assert '<style' not in rendered.lower()

