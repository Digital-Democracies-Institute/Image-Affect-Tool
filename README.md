# df-digital-tool-containers

## Run without Docker

### The server terminal:

```source venv/bin/activate```

```cd backend/```

```pip install -r requirements.txt```

```python3 manage.py makemigrations```
```python3 manage.py migrate```
```python3 manage.py runserver 8050```

### Celery terminal: 

```source venv/bin/activate```

```cd backend/```

```export OBJC_DISABLE_INITIALIZE_FORK_SAFETY=YES```
```python3 -m celery -A backend worker -l info```

Navigate to: http://127.0.0.1:8050/instagram_scroll/Upload/ 
You should see the Upload UI