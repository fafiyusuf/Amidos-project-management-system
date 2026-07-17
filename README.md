# Amidos — Project Management System

A full-stack project & task manager built for the assessment brief: Next.js frontend,
Express REST API backend, Neon (serverless Postgres) database, JWT authentication.

```
pms/
├── backend/   Express API (auth, projects, tasks) + Neon Postgres
└── frontend/  Next.js 14 (App Router) client
```

## Features

**Frontend**
- Login / register with client-side validation
- Dashboard with project cards, progress bars, and search
- Create / edit / delete projects
- Kanban-style task board per project (To Do / In Progress / Completed)
- Create / edit / delete tasks, inline status changes
- Search and status filtering on the task board
- Responsive layout, keyboard-accessible modals, focus states

**Backend**
- RESTful JSON API under `/api`
- JWT-based authentication (register, login, `/auth/me`)
- Postgres via `pg`, hosted on Neon
- Input validation with `express-validator`
- Centralized error handling with consistent error shape
- Ownership checks — a user can only see/edit their own projects and tasks

---

## 1. Prerequisites

- Node.js 18+
- A free [Neon](https://neon.tech) account (serverless Postgres)
- Git

## 2. Create your Neon database

1. Sign up at neon.tech and create a new project.
2. Open the project's **Connection Details** and copy the connection string.
   It looks like:
   ```
   postgresql://user:password@ep-xxxx-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. You'll paste this into `backend/.env` in the next step.

## 3. Backend setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL` — your Neon connection string from step 2
- `JWT_SECRET` — any long random string (e.g. `openssl rand -hex 32`)

Install dependencies and run the schema migration once against your Neon database:

```bash
npm install
npm run migrate     # creates users, projects, tasks tables
npm run seed        # loads sample users, projects, and tasks for local dev
npm run dev          # starts the API on http://localhost:5000
```

Verify it's running:

```bash
curl http://localhost:5000/api/health
# {"status":"ok","time":"..."}
```

## 4. Frontend setup

In a new terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev          # starts Next.js on http://localhost:3000
```

`NEXT_PUBLIC_API_URL` in `.env.local` should point at your backend (defaults to
`http://localhost:5000/api`, correct for local dev).

Open `http://localhost:3000` — you'll be redirected to `/login`. Register a new
account to get started.

Seeded demo accounts use the password `Password123!`.

---

## API Reference

All routes are prefixed with `/api`. Authenticated routes require
`Authorization: Bearer <token>`.

| Method | Route                              | Description                          |
|--------|-------------------------------------|---------------------------------------|
| POST   | `/auth/register`                    | Create account, returns user + token  |
| POST   | `/auth/login`                       | Log in, returns user + token          |
| GET    | `/auth/me`                          | Current user (auth required)          |
| GET    | `/projects`                         | List my projects                      |
| POST   | `/projects`                         | Create a project                      |
| GET    | `/projects/:id`                     | Get one project                       |
| PUT    | `/projects/:id`                     | Update a project                      |
| DELETE | `/projects/:id`                     | Delete a project (cascades to tasks)  |
| GET    | `/projects/:projectId/tasks`        | List tasks (supports `?status=&search=`) |
| POST   | `/projects/:projectId/tasks`        | Create a task                         |
| PUT    | `/projects/:projectId/tasks/:id`    | Update a task                         |
| DELETE | `/projects/:projectId/tasks/:id`    | Delete a task                         |
| GET    | `/tasks`                            | Search/filter tasks across all my projects |

Task `status` is one of `todo`, `in_progress`, `completed`.

Errors come back as:
```json
{ "error": { "message": "...", "details": [{ "field": "email", "message": "..." }] } }
```

---

## Deployment (for the live demo link)

**Backend → Render / Railway / Fly.io** (any Node host works):
1. Push this repo to GitHub.
2. Create a new web service pointing at `backend/`.
3. Set env vars: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`
   (your deployed frontend URL), `NODE_ENV=production`.
4. Build command: `npm install`. Start command: `npm start`.
5. Run `npm run migrate` once (Render/Railway both support one-off shell commands).

**Frontend → Vercel** (native Next.js support):
1. Import the repo, set root directory to `frontend/`.
2. Set env var `NEXT_PUBLIC_API_URL` to your deployed backend's `/api` URL.
3. Deploy. Vercel gives you the live demo link.

---

## Tech decisions worth noting

- **Ownership model**: every project row has an `owner_id`; every query for
  projects/tasks filters by the authenticated user's id, so users can never
  read or mutate each other's data even by guessing UUIDs.
- **Cascading deletes**: `tasks.project_id` has `ON DELETE CASCADE`, so deleting
  a project cleanly removes its tasks in the database rather than needing
  application-level cleanup.
- **Validation**: `express-validator` runs on every write route; Postgres
  constraint violations (unique email, invalid UUID, etc.) are also mapped to
  friendly HTTP errors in `middleware/errorHandler.js`.
- **Auth**: passwords hashed with bcrypt (10 rounds), JWTs signed server-side,
  stored in `localStorage` on the client and sent as a Bearer token.

## Local development without Neon

If you'd rather run Postgres locally for development, any standard Postgres 14+
instance works — just point `DATABASE_URL` at it (SSL isn't required locally,
though the pool config in `src/config/db.js` sets `rejectUnauthorized: false`
which is harmless either way).
