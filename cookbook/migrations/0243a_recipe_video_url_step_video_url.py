from django.db import migrations, models


class Migration(migrations.Migration):
    # this migration was first published as 0244_recipe_video_url_step_video_url, it was renamed so it does not clash
    # with upstream's 0244. Instances that already applied the old name are recognized through `replaces`.
    replaces = [('cookbook', '0244_recipe_video_url_step_video_url')]

    dependencies = [
        ('cookbook', '0243_auto_20261018_1149'),
    ]

    operations = [
        migrations.AddField(
            model_name='recipe',
            name='video_url',
            field=models.CharField(blank=True, default=None, max_length=1024, null=True),
        ),
        migrations.AddField(
            model_name='step',
            name='video_url',
            field=models.CharField(blank=True, default=None, max_length=1024, null=True),
        ),
    ]
