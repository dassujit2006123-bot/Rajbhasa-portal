import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'drdo_backend.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

credentials = [
    {
        'username': 'drdo_admin',
        'email': 'admin@drdo.local',
        'password': 'Drdo@2026!',
        'superuser': True,
        'staff': True,
    },
    {
        'username': 'drdo_user',
        'email': 'user@drdo.local',
        'password': 'User@2026!',
        'superuser': False,
        'staff': False,
    },
]

for cred in credentials:
    user, created = User.objects.get_or_create(username=cred['username'], defaults={'email': cred['email']})
    user.set_password(cred['password'])
    user.email = cred['email']
    user.is_active = True
    user.is_staff = cred['staff']
    user.is_superuser = cred['superuser']
    user.save()
    print(f"{cred['username']}: {'created' if created else 'updated'}; active={user.is_active}; staff={user.is_staff}; superuser={user.is_superuser}")
