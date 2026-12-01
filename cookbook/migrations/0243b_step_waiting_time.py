# fork: waiting time per step, additive (default 0), existing steps keep their working time in `time`

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('cookbook', '0243_auto_20261018_1149'),
    ]

    operations = [
        migrations.AddField(
            model_name='step',
            name='waiting_time',
            field=models.IntegerField(blank=True, default=0),
        ),
    ]
