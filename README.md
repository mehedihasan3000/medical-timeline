# Medical Timeline

A full-stack medical record management application that lets patients track their health history and clinicians monitor event timelines. Built with a modern TypeScript stack — Next.js 16 on the frontend, Express on the backend, MongoDB for persistence, and better-auth for authentication.

## Architecture

```
medical-timeline/
├── frontend/       # Next.js 16 App Router + Tailwind CSS 4 + @heroui/react
├── backend/        # Express + better-auth + MongoDB (deployed as Vercel serverless function)
└── root            # Orchestrates both packages via npm --prefix + concurrently
```

The frontend proxies `/api/*` requests to the backend through Next.js rewrites, keeping CORS concerns isolated. Auth is handled server-side by better-auth on Express, with the frontend consuming session state via `better-auth/react`.

## Tech Stack

| Area          | Technologies                                  |
| ------------- | --------------------------------------------- |
| Frontend      | Next.js 16, React 19, TypeScript, Tailwind CSS 4, @heroui/react, framer-motion |
| Backend       | Express, TypeScript, better-auth, MongoDB driver |
| Database      | MongoDB (single instance, medical-timeline-agentcode) |
| Deployment    | Vercel (both frontend & backend)              |

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Start both frontend (port 3000) and backend (port 5000)
npm run dev
```

## Key Features

- **Medical Event CRUD** — Log appointments, medications, vaccinations, lab results, surgeries, symptoms, and notes with rich metadata (status, severity, vitals, doctor, location)
- **Timeline Dashboard** — Chronological view with color-coded event types, search/filter/sort, inline edit and delete
- **Authentication** — Email/password auth with session management (better-auth)
- **User Profiles** — Editable name, avatar upload, role-based UI
- **Admin Panel** — User management, role promotion/demotion, global event log, dashboard statistics
- **Dark Mode** — Full glassmorphism dark theme with teal/blue gradients
- **Responsive** — Mobile-first layout across all pages
