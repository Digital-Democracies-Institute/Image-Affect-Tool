#!/bin/sh

until cd /app/backend
do
    echo "Waiting for server volume..."
done

# run a worker :)
# CPU budget: 4 videos at a time x 2 torch threads each = the server's 8 cores. By default
# Celery runs one job per core and torch starts one thread per core inside every job, so four
# simultaneous uploads put 32 busy threads on 8 cores and each took ~21 min instead of ~25 s
# (load test, 2026-11-28). Both can be overridden in .env if the server size changes.
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-2}"
python -m celery -A backend worker -l info --concurrency "${CELERY_CONCURRENCY:-4}"
