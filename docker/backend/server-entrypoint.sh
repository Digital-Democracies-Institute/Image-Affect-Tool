#!/bin/sh

until cd /app/backend
do
    echo "Waiting for server volume..."
done


until python manage.py migrate
do
    echo "Waiting for db to be ready..."
    sleep 2
done


python manage.py collectstatic --noinput

# Create superuser if not exists (reads DJANGO_SUPERUSER_* from the environment,
# keeping the password out of the process argument list)
python manage.py createsuperuser --noinput || echo "Superuser already exists."

# Production WSGI server. --preload imports the app (including torch, via the task module)
# once before forking, so the workers share that memory. The compose nginx proxies to port 8000.
# Unlike runserver it does not reload on code changes: restart the server container after edits.
# (For local debugging: python manage.py runserver 0.0.0.0:8000)
exec gunicorn backend.wsgi --bind 0.0.0.0:8000 --workers 3 --preload --timeout 120 \
    --access-logfile - --error-logfile -