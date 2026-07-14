# EduTrack Backend Setup

This project now uses a PostgreSQL database with Drizzle ORM and real authentication via iron-session cookies.

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:

- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — long random secret for iron-session (at least 32 characters)
- `NEXT_PUBLIC_APP_URL` — public app URL (defaults to `http://localhost:13000`)

## Database

1. Create a PostgreSQL database.
2. Set `DATABASE_URL` in `.env`.
3. Run migrations:

```bash
pnpm db:migrate
```

## Seed Demo Data

After migrations, seed the database with demo users, classes, assignments, etc.:

```bash
pnpm db:seed
```

Demo credentials after seeding:

- Student: `student@edutrack.dev` / `student123`
- Teacher: `teacher@edutrack.dev` / `teacher123`
- Admin: `admin@edutrack.dev` / `admin123`
- Reviewer: `reviewer@edutrack.dev` / `reviewer123`
- Finance: `finance@edutrack.dev` / `finance123`
- Developer: `dev@edutrack.dev` / `developer123`

## Development

```bash
pnpm dev
```

## Build

```bash
npx next build
```

## Drizzle Studio

```bash
pnpm db:studio
```

## API Routes

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/register`
- `GET /api/users`
- `GET /api/invites`, `POST /api/invites`
- `GET /api/invites/[code]`
- `GET /api/rooms`, `POST /api/rooms`, `DELETE /api/rooms`
- `GET /api/courses`, `POST /api/courses`, `DELETE /api/courses`
- `GET /api/modules`, `POST /api/modules`, `DELETE /api/modules`
- `GET /api/classes`, `POST /api/classes`, `DELETE /api/classes`
- `GET /api/enrollments`, `POST /api/enrollments`, `DELETE /api/enrollments`
- `GET /api/assignments`, `POST /api/assignments`, `DELETE /api/assignments`
- `GET /api/submissions`, `POST /api/submissions`
- `GET /api/grades`, `POST /api/grades`
- `GET /api/certificates`, `POST /api/certificates`, `DELETE /api/certificates`
- `GET /api/health`
