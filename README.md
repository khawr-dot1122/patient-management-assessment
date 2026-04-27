# Patient Management — Take-Home

A small full-stack Patient Management app for clinics. A user belongs to one
clinic, sees only that clinic's patients, and can create / update / delete them.

## Stack

- **Backend:** Django 5 + Django REST Framework, PostgreSQL (SQLite fallback)
- **Frontend:** React 18 + TypeScript, Vite
- **Auth:** DRF token authentication
- **Infra:** Docker Compose, GitHub Actions

## Domain

- `Clinic` — has many `User`s, `Patient`s, `Clinician`s
- `Patient` — belongs to one `Clinic`, has many `Appointment`s
- `Appointment` — belongs to one `Patient`, has many `Clinician`s (M2M)
- `User` (custom) — belongs to one `Clinic`

All patient endpoints are scoped to the requesting user's clinic.

## Run with Docker

Requirements: Docker + Docker Compose.

```bash
docker compose up --build
```

This starts:

- `db` — Postgres 16
- `backend` — Django on http://localhost:8000 (runs migrations + seeds demo data)
- `frontend` — Vite dev server on http://localhost:5173

Open <http://localhost:5173> and sign in with the seeded credentials:

```
username: demo
password: demo12345
```

The seed creates a "Demo Clinic", three sample patients, a few clinicians, and
one appointment.

To shut down and wipe the database:

```bash
docker compose down -v
```

### Custom ports / image registry

If port 8000 or 5173 is already in use locally, override them at the
command line — the compose file reads `BACKEND_PORT`, `FRONTEND_PORT`:

```bash
BACKEND_PORT=8010 FRONTEND_PORT=5180 docker compose up --build
# then open http://localhost:5180
```

If your network can't reach Docker Hub (`registry-1.docker.io`), the
compose file also accepts mirror images via `PYTHON_IMAGE`, `NODE_IMAGE`,
`POSTGRES_IMAGE`. Public AWS ECR mirrors work as drop-ins:

```bash
PYTHON_IMAGE=public.ecr.aws/docker/library/python:3.12-slim \
NODE_IMAGE=public.ecr.aws/docker/library/node:20-alpine \
POSTGRES_IMAGE=public.ecr.aws/docker/library/postgres:16-alpine \
docker compose up --build
```

## API

All endpoints below require `Authorization: Token <token>`.

| Method | Path                                  | Description                       |
| ------ | ------------------------------------- | --------------------------------- |
| POST   | `/api/auth/login/`                    | Get a token (username + password) |
| GET    | `/api/auth/me/`                       | Current user + clinic             |
| GET    | `/api/patients/`                      | List patients for user's clinic   |
| POST   | `/api/patients/`                      | Create patient                    |
| GET    | `/api/patients/{id}/`                 | Retrieve patient                  |
| PUT    | `/api/patients/{id}/`                 | Update patient                    |
| DELETE | `/api/patients/{id}/`                 | Delete patient                    |
| POST   | `/api/patients/{id}/appointments/`    | Add appointment to a patient      |
| GET    | `/api/clinicians/`                    | List clinicians                   |
| GET    | `/api/appointments/`                  | List appointments                 |

## Local development (without Docker)

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed
python manage.py runserver
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## CI

`.github/workflows/ci.yml` runs on push, pull_request, and **workflow_dispatch**
(so it can be started on demand from the Actions tab). It runs:

1. Backend — install deps, run migrations, `manage.py check`.
2. Frontend — install deps, type-check + build.
3. Docker — `docker compose build` on the whole stack.

## Project layout

```
.
├── backend/                 # Django project
│   ├── accounts/            # Custom User + Clinic, login, /me
│   ├── patients/            # Patient, Appointment, Clinician + ViewSets
│   ├── config/              # settings, urls, wsgi
│   └── Dockerfile
├── frontend/                # React + TypeScript (Vite)
│   ├── src/
│   │   ├── api/             # fetch client + token helper
│   │   ├── components/      # Login, PatientList, PatientForm
│   │   ├── App.tsx
│   │   └── types.ts
│   └── Dockerfile
├── docker-compose.yml
├── .github/workflows/ci.yml
└── README.md
```
