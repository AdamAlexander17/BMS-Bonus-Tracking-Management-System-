from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('app', '0032_externaltransaction'),
    ]

    operations = [
        migrations.AddField(
            model_name='client',
            name='comment',
            field=models.CharField(blank=True, default='', max_length=1000),
        ),
    ]
