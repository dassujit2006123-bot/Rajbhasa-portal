import os
import sys
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from dotenv import load_dotenv

# 1. Load configuration from .env
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, '.env'))

db_name = os.getenv('DB_NAME', 'drdo_rajbhasa')
db_user = os.getenv('DB_USER', 'postgres')
db_pass = os.getenv('DB_PASSWORD', 'postgres')
db_host = os.getenv('DB_HOST', '127.0.0.1')
db_port = os.getenv('DB_PORT', '5432')

print("="*60)
print("     DRDO RAJBHASA PORTAL - POSTGRESQL INITIALIZATION SCRIPT")
print("="*60)
print(f"Connecting to database server at {db_host}:{db_port} as user '{db_user}'...")

# 2. Connect to postgres default DB and create drdo_rajbhasa database if not exists
try:
    conn = psycopg2.connect(
        dbname='postgres',
        user=db_user,
        password=db_pass,
        host=db_host,
        port=db_port
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()
    
    # Check if database already exists
    cursor.execute(f"SELECT 1 FROM pg_database WHERE datname='{db_name}'")
    exists = cursor.fetchone()
    
    if not exists:
        print(f"Creating PostgreSQL database: '{db_name}'...")
        cursor.execute(f"CREATE DATABASE {db_name}")
        print("Database created successfully!")
    else:
        print(f"PostgreSQL database '{db_name}' already exists.")
        
    cursor.close()
    conn.close()
except psycopg2.OperationalError as err:
    print("\n[ERROR] Failed to connect to PostgreSQL server.")
    print("Please ensure:")
    print(" 1. PostgreSQL server is running.")
    print(f" 2. The password in your backend/.env file matches your PostgreSQL password (currently: '{db_pass}').")
    print("\nDetailed Error Info:")
    print(err)
    sys.exit(1)

# 3. Import django settings to run migrations and seed data
print("\nInitializing Django environment and applying database migrations...")
sys.path.append(BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'drdo_backend.settings')

import django
django.setup()

from django.core.management import call_command
try:
    # Run django migrate on postgres
    call_command('migrate', interactive=False)
    print("Database migrations applied successfully!")
except Exception as e:
    print("\n[ERROR] Failed to run database migrations:")
    print(e)
    sys.exit(1)

# 4. Create superusers: Chhaya and Chhayakanta
from django.contrib.auth import get_user_model
User = get_user_model()

users_to_seed = [
    ('Chhaya', '12345678', 'chhaya@drdo.res.in'),
    ('Chhayakanta', '12345678', 'chhayakanta@drdo.res.in'),
    ('admin', 'admin', 'admin@drdo.res.in')
]

print("\nSeeding admin users into PostgreSQL database...")
for username, password, email in users_to_seed:
    try:
        if not User.objects.filter(username=username).exists():
            User.objects.create_superuser(username, email, password)
            print(f" - Superuser created successfully: {username} (Password: {password})")
        else:
            # Update password for existing user to match request
            u = User.objects.get(username=username)
            u.set_password(password)
            u.is_superuser = True
            u.is_staff = True
            u.save()
            print(f" - User '{username}' already exists. Password updated successfully to: '{password}'")
    except Exception as e:
        print(f" - [ERROR] Failed to seed user {username}: {e}")

print("\n" + "="*60)
print("SUCCESS: PostgreSQL is fully configured and ready for connection!")
print("="*60)
