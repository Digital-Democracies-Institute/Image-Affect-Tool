# df-digital-tool-containers

## Run with Docker containers

NOTE: Docker Desktop must already be running, download here for your OS of choice: https://www.docker.com/products/docker-desktop/

In directory root (i.e. df-digital-tool-containers/), assuming no existing Images of this repo have been pulled, run:
```docker-compose build ```
```docker-compose up```


## Run without Docker
### The server terminal:

```source venv/bin/activate```

```pip install -r requirements.txt```

```cd backend/```

```python3 manage.py makemigrations```
```python3 manage.py migrate```
```python3 manage.py runserver 8050```

### Celery terminal: 

```source venv/bin/activate```

```cd backend/```

```export OBJC_DISABLE_INITIALIZE_FORK_SAFETY=YES```
```python3 -m celery -A backend worker -l info```

Navigate to i.e. http://127.0.0.1:8050/instagram_scroll/Upload/ 
You should see the Upload UI