from django.db import migrations, models


class Migration(migrations.Migration):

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
