FROM python:3.9.7

# RUN apk update
# RUN apk --no-cache add linux-headers gcc g++ gfortran openblas-dev cmake make geos-dev

RUN apt-get update && apt-get install ffmpeg libsm6 libxext6  -y

WORKDIR /app

RUN pip install --upgrade pip wheel

RUN pip install gunicorn
RUN pip install torch torchvision -f https://download.pytorch.org/whl/torch_stable.html
RUN pip install shapely
RUN pip install opencv-python

ADD ./requirements.txt /app/
RUN pip install -r requirements.txt

ADD ./backend /app/backend
ADD ./docker /app/docker

RUN chmod +x /app/docker/backend/server-entrypoint.sh
RUN chmod +x /app/docker/backend/worker-entrypoint.sh