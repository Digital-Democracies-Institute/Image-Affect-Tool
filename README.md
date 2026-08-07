# Image Affect Tool

![Image Affect Tool screenshot](screenshot.png)

## Introduction

Image Affect Tool is a containerized research toolkit for studying
affective responses to social-media feeds. Participants upload screen
recordings of their Instagram or TikTok scroll sessions; a Django + Celery backend extracts discrete images from the video, groups visually similar frames, and uploads representative images to S3. Participants then annotate their affective response to each image of their own scroll session through a web frontend (Expo/React Native, served as a web app), one at a time.

The stack has three moving parts:

- **backend** — Django + Django REST Framework, with Celery workers doing video-processing tasks (frame extraction, dedup, grouping, S3 upload) asynchronously
- **frontend** — an Expo/React Native app that runs as a web app in practice; this is what participants use to sign up, upload a recording, and rate the images extracted from it.
- **nginx** — reverse-proxies requests to the Django backend and serves static/media files directly (Django doesn't serve static files itself once `DEBUG=False`).

Postgres and Redis run as supporting containers (the DB, and the Celery broker/result backend, respectively).

See `CITATION.cff` for authorship and how to cite this work, and `DDI Image Affects Frontend Documentation.pdf` for a walkthrough of the frontend UX/flow.

---

## Getting started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) —
  make sure it's running before you start.
- Git.
- An S3 bucket + AWS credentials with write access (see [Environment
  variables](#1-configure-environment-variables) below) — the video-processing
  pipeline uploads extracted frames to S3, so the app can't do its core job
  without one. You'll need to provision this yourself; it isn't part of
  this repo.

That's everything needed for the Docker path. The no-Docker dev path
additionally needs a local Python 3.9 environment and Node.js 22 — see
[Running without Docker](#run-without-docker-for-development)
below.

### 1. Configure environment variables

```bash
git clone https://github.com/Digital-Democracies-Institute/Image-Affect-Tool.git
cd Image-Affect-Tool
cp env_sample .env
```

Then fill in `.env`. Reference:

| Variable | Required | Notes |
|---|---|---|
| `DJANGO_SECRET_KEY` | Yes | No default — Django will fail to start without it. Generate any long random string. |
| `DJANGO_SUPERUSER_USERNAME` / `DJANGO_SUPERUSER_PASSWORD` / `DJANGO_SUPERUSER_EMAIL` | Yes | An admin account is auto-created from these on first boot. You'll use them to log into `/admin` and approve new participant accounts. |
| `DEBUG` | Yes | `True` for local dev, `False` for production. Note: the Docker Compose files also hardcode this per-environment (see below), so this mostly matters if you're running the backend outside Docker. |
| `IS_PRODUCTION` | Yes | Same story as `DEBUG`. |
| `POSTGRES_NAME` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | Recommended | Default to `postgres`/`postgres`/`postgres` if left blank. Fine for local dev; change `POSTGRES_PASSWORD` for anything shared or long-lived. |
| `aws_access_key_id` / `aws_secret_access_key` / `s3_bucket_name` / `aws_region_name` | Yes | Used directly by the Celery video-processing task to upload extracted frames to S3. Without these, uploads will fail once a user actually submits a recording — the rest of the app will look fine until then, which makes this easy to miss. |

### 2. Run with Docker containers

In directory root (i.e. Image-Affect-Tool/), assuming no existing Images of this repo have been pulled, run:
```docker-compose build```
```docker-compose up```

If there is a container running, open a new Terminal window and run the following for a clean restart:

```docker-compose kill``` 
```docker-compose down```

Then run the ```docker-compose build``` and ```docker-compose up``` commands again.

### 3. Open the app

Once the containers are up and operational, you can navigate to: 
```http://localhost:8081``` -- this where the frontend of the project is accessed
```http://localhost/admin``` -- this is where the django admin screen is accessed

### 4. Create and approve your first account:

1. In the frontend, sign up for an account.
2. New accounts aren't usable until approved. Log into
   `http://localhost/admin` with the `DJANGO_SUPERUSER_*` credentials from
   your `.env`, find the new user, and approve it.
3. Log in from the frontend with the now-approved account.

### Troubleshooting

Getting around CORS errors:  

```open -n -a /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --args --user-data-dir="/tmp/chrome_dev_test" --disable-web-security```

Note: This disables CORS in the browser, so only use this for local development for this project and not for general browsing.

If you see a 502 bad gateway nginx error, remove and kill all containers and run the build again.

---

## Production deployment

### If on the DDI production server, run:
    docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

In production, a host-level nginx (outside Docker) is the actual public entrypoint — it serves the frontend's static build from /var/www/html/ and proxies API requests to the containerized nginx service, which only listens on 127.0.0.1:8050. That's why updating the frontend means rebuilding the static export and copying it to /var/www/html/ rather than restarting a container.

#### after running git pull, do the following to update the front end
- `cd /home/ubuntu/Image-Affect-Tool/frontend`
- `npm run web-build`
- `sudo cp -r dist/* /var/www/html/`


#### Then navigate to https://image-archiver.digitaldemocracies.org/

#### After creating an account, you can approve it through https://image-archiver.digitaldemocracies.org/admin/ via the admin username and password that you created in the .env file.

Note: if deploying to your own server or have forked this project, these URLs will of course differ based on your own remote server configuration.

---

## Run without Docker: For Development
### The server terminal:

```source venv/bin/activate```

```pip install -r requirements.txt```

```cd backend/```

```python3 manage.py makemigrations```
```python3 manage.py migrate```
```python3 manage.py runserver 8050```

### Celery terminal: 

Open a new Terminal window and run: 

```source venv/bin/activate```

```cd backend/```

```export OBJC_DISABLE_INITIALIZE_FORK_SAFETY=YES```
```python3 -m celery -A backend worker -l info```

Navigate to i.e. http://127.0.0.1:8050/instagram_scroll/
You should see the Upload UI

