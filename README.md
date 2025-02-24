# df-digital-tool-containers

## Run with Docker containers

NOTE: Docker Desktop must already be running, download here for your OS of choice: https://www.docker.com/products/docker-desktop/

Place a `.env` file in the directory root, copying the `env_sample` format.

In directory root (i.e. df-digital-tool-containers/), assuming no existing Images of this repo have been pulled, run:
```docker-compose build```
```docker-compose up```

If there is a container running, open a new Terminal window and run:

```docker-compose kill``` 
```docker-compose down```

Then run the ```docker-compose build``` and ```docker-compose up``` commands again.

Once the containers are up and operational, you will need to navigate to: 
```http://localhost:8081``` -- this where the frontend of the project is accessed
```http://localhost/admin``` -- this is where the django admin screen is accessed

Get around the CORS error:  

```open -n -a /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --args --user-data-dir="/tmp/chrome_dev_test" --disable-web-security```

If you see a 502 bad gateway nginx error, remove and kill all containers and run the build again 

---
### If on the production server, run:
    docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

#### after running git pull, do the following to update the front end
- `cd /home/ubuntu/df-digital-tool-containers/frontend`
- `npm run web-build`
- `sudo cp -r dist/* /var/www/html/`


#### Then navigate to https://image-archiver.digitaldemocracies.org/

#### After creating an account, you can approve it through https://image-archiver.digitaldemocracies.org/admin/ via the admin username and password that you created in the .env file.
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

