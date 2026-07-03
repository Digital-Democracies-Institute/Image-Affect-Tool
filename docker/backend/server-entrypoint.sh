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

#gunicorn backend.wsgi --bind 127.0.0.1:8000 --workers 4 --threads 4

# Create superuser if not exists (reads DJANGO_SUPERUSER_* from the environment,
# keeping the password out of the process argument list)
python manage.py createsuperuser --noinput || echo "Superuser already exists."

# for debug
python manage.py runserver 0.0.0.0:8000