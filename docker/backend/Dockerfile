FROM python:3.12-bookworm

# RUN apk update
# RUN apk --no-cache add linux-headers gcc g++ gfortran openblas-dev cmake make geos-dev

RUN apt-get update && apt-get install ffmpeg libsm6 libxext6  -y

WORKDIR /app

RUN pip install --upgrade pip wheel

# CPU-only builds: the server has no GPU, and the CUDA wheels add several GB of unused libraries.
# Pinned here because these +cpu builds come from the PyTorch index, not PyPI; their dependencies
# are pinned in requirements.txt (hence --no-deps).
RUN pip install --no-deps torch==2.8.0 torchvision==0.23.0 --index-url https://download.pytorch.org/whl/cpu

ADD ./requirements.txt /app/
RUN pip install -r requirements.txt && pip check

ADD ./backend /app/backend
ADD ./docker /app/docker

RUN chmod +x /app/docker/backend/server-entrypoint.sh
RUN chmod +x /app/docker/backend/worker-entrypoint.sh