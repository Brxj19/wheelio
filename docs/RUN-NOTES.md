# RUN NOTES

Date: 2026-06-21

## What I Did

Goal: get the app running locally on macOS, verify it, and document the run without changing application code.

Important deviation:
- Docker CLI was not available on this machine, so I could not use the requested Docker-based datastore startup.
- I created `docker-compose.override.yml` as requested, but it was not used in the final run because Docker itself was unavailable.
- To keep the app runnable, I started local MySQL, Redis, and MongoDB processes directly on the host.
- MySQL had an existing process already occupying `3306`, so the project-local instance was started on `3307` and the backend env was pointed there.

## Files Created Or Updated

- `docker-compose.override.yml`
- `backend/.env`
- `docs/RUN-NOTES.md`

## Exact Commands Run

### Datastore setup

```bash
docker compose up -d mysql mongodb redis
```

This failed because Docker was not installed in the shell:

```text
zsh:1: command not found: docker
```

Then I used Homebrew and local binaries instead:

```bash
brew install mysql@8.0 mongodb/brew/mongodb-community@7.0
brew trust mongodb/brew
brew install mysql@8.0 mongosh
brew services stop mysql@8.0
```

Project-local MySQL on `3307`:

```bash
BASE=/private/tmp/sigfleet-mysql3307
mkdir -p "$BASE"
/opt/homebrew/opt/mysql@8.0/bin/mysqld --initialize-insecure --basedir=/opt/homebrew/opt/mysql@8.0 --datadir="$BASE" --user=$(id -un)
/opt/homebrew/opt/mysql@8.0/bin/mysqld --daemonize --basedir=/opt/homebrew/opt/mysql@8.0 --datadir="$BASE" --user=$(id -un) --socket="$BASE/mysql.sock" --port=3307 --bind-address=127.0.0.1 --mysqlx-port=33070 --mysqlx-bind-address=127.0.0.1 --mysqlx-socket="$BASE/mysqlx.sock" --log-error="$BASE/mysql.err"
/opt/homebrew/opt/mysql@8.0/bin/mysql -h 127.0.0.1 -P 3307 -u root -e "CREATE DATABASE IF NOT EXISTS zoomcar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS 'zoomuser'@'localhost' IDENTIFIED BY 'zoompass'; CREATE USER IF NOT EXISTS 'zoomuser'@'127.0.0.1' IDENTIFIED BY 'zoompass'; GRANT ALL PRIVILEGES ON zoomcar.* TO 'zoomuser'@'localhost'; GRANT ALL PRIVILEGES ON zoomcar.* TO 'zoomuser'@'127.0.0.1'; FLUSH PRIVILEGES;"
```

Redis:

```bash
BASE=/private/tmp/sigfleet-redis
mkdir -p "$BASE"
redis-server --port 6379 --appendonly yes --daemonize yes --dir "$BASE" --pidfile "$BASE/redis.pid" --logfile "$BASE/redis.log"
```

MongoDB 7:

```bash
BASE=/private/tmp/sigfleet-mongo
INSTALL=/private/tmp/mongodb-macos-aarch64-7.0.37
rm -rf "$BASE"
mkdir -p "$BASE"
"$INSTALL/bin/mongod" --dbpath "$BASE" --bind_ip 127.0.0.1 --port 27017 --fork --logpath "$BASE/mongod.log" --pidfilepath "$BASE/mongod.pid"
/opt/homebrew/bin/mongosh --host 127.0.0.1 --port 27017 --quiet --eval 'db = db.getSiblingDB("admin"); if (db.getUser("mongouser") == null) { db.createUser({user:"mongouser", pwd:"mongopass", roles:[{role:"root", db:"admin"}]}); }'
"$INSTALL/bin/mongod" --dbpath "$BASE" --bind_ip 127.0.0.1 --port 27017 --auth --fork --logpath "$BASE/mongod.log" --pidfilepath "$BASE/mongod.pid"
```

### Backend

```bash
python3 -m venv backend/venv
. backend/venv/bin/activate
pip install -r backend/requirements.txt
cd backend && alembic upgrade head && python app/seed.py
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend

```bash
cd frontend && npm install
cd frontend && npm run dev
cd frontend && npm run build
```

### Browser verification

I used a temporary `/private/tmp/sigfleet-playwright` workspace with `playwright-core` and the installed Chrome app to verify the live frontend.

## Env Notes

`backend/.env` values used for local development:

- `MYSQL_URL=mysql+aiomysql://zoomuser:zoompass@127.0.0.1:3307/zoomcar`
- `MONGODB_URL=mongodb://mongouser:mongopass@127.0.0.1:27017/zoomcar_docs?authSource=admin`
- `REDIS_URL=redis://127.0.0.1:6379/0`
- `SECRET_KEY=local-dev-secret-key-please-change-me-32chars-min`
- `FRONTEND_URL=http://127.0.0.1:5173`
- `BACKEND_URL=http://localhost:8000/api`
- `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000`
- `SMTP_HOST=`, `SMTP_USER=`, `SMTP_PASSWORD=`, `SMTP_FROM=` left blank
- `OPENROUTER_API_KEY=`, `GEMINI_API_KEY=`, `GROQ_API_KEY=` left blank

What the placeholders degrade:

- Blank SMTP values mean OTP emails are not sent.
- Blank AI keys mean chatbot / AI-assisted features stay disabled or degrade gracefully.

## Seeded Logins

All seeded users are active and verified. Passwords are role-based:

| Role | Emails | Password |
| --- | --- | --- |
| Admin | `admin@sigfleet.com`, `ops@sigfleet.com` | `Admin@123` |
| Vehicle manager | `ravi@sigfleet.com`, `priya@sigfleet.com`, `arjun@sigfleet.com`, `sneha@sigfleet.com`, `karan@sigfleet.com`, `anika@sigfleet.com`, `deepak@sigfleet.com` | `Manager@123` |
| Customer | `amit@example.com`, `divya@example.com`, `rohan@example.com`, `meera@example.com`, `vikram@example.com`, `pooja@example.com`, `sid@example.com`, `lakshmi@example.com`, `nikhil@example.com`, `tanvi@example.com` | `Customer@123` |

Verified during this run:

- `admin@sigfleet.com` / `Admin@123`
- `amit@example.com` / `Customer@123`

## Verify Results

Passed:

- `http://127.0.0.1:8000/api/docs` returned `200 OK`
- `http://127.0.0.1:5173` loaded the SigFleet home page
- Admin login succeeded and landed on `/admin/dashboard`
- Customer login succeeded and landed on `/customer/dashboard`
- `cd frontend && npm run build` completed successfully

Notes:

- The first browser-side login attempt failed because the backend CORS allowlist only covered `localhost`, not `127.0.0.1`.
- After updating `backend/.env` to allow both loopback hostnames and restarting Uvicorn, the browser login flow passed.

## Errors Hit Verbatim

```text
zsh:1: command not found: docker
```

```text
Error: Refusing to load formula mongodb/brew/mongodb-community@7.0 from untrusted tap mongodb/brew.
Run `brew trust --formula mongodb/brew/mongodb-community@7.0` or `brew trust mongodb/brew`.
```

```text
Error: Your Xcode (16.3) at /Applications/Xcode.app is too outdated.
Please update to Xcode 26.3 (or delete it).
```

```text
Could not connect to Redis at 127.0.0.1:6379: Operation not permitted
```

```text
Access to XMLHttpRequest at 'http://localhost:8000/api/auth/login' from origin 'http://127.0.0.1:5173' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

```text
Failed to load resource: net::ERR_FAILED
```

## Stopping Everything

For the Docker version of the stack:

```bash
docker compose down
```

For this run, stop the live processes as well:

- Ctrl-C the backend Uvicorn terminal
- Ctrl-C the frontend Vite terminal
- Stop MySQL, Redis, and MongoDB using the pid files under `/private/tmp`

