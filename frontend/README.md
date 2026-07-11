# Medical Timeline — Frontend

A premium, dark-mode medical timeline app for recording appointments, medications, symptoms, vaccinations, lab results, surgeries, and other health events. Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, and **better-auth**.

## Tech Stack

| Layer        | Technology                                                          |
| ------------ | ------------------------------------------------------------------- |
| Framework    | Next.js 16 (App Router)                                             |
| Language     | TypeScript 5                                                        |
| UI Library   | @heroui/react v3                                                    |
| Icons        | @gravity-ui/icons v2                                                |
| Styling      | Tailwind CSS 4 + glassmorphism design                               |
| Auth         | better-auth v1 (email/password, MongoDB adapter)                    |
| Animations   | framer-motion                                                       |
| Deployment   | Vercel                                                              |

## Getting Started

```bash
# From the frontend directory
npm install
npm run dev
```

Or from the project root (starts both frontend and backend):

```bash
npm run dev
```

The app runs at **http://localhost:3000**. API requests are proxied to the backend at `http://localhost:5000` via Next.js rewrites.

## Project Structure

```
src/
├── app/                  # App Router pages
│   ├── layout.tsx        # Root layout (fonts, dark mode, providers)
│   ├── page.tsx          # Landing page
│   ├── providers.tsx     # Client-side providers
│   ├── error.tsx         # Global error boundary
│   ├── not-found.tsx     # 404 page
│   ├── login/            # Sign-in page
│   ├── register/         # Sign-up page
│   ├── dashboard/        # Timeline CRUD
│   │   └── profile/      # User profile
│   └── admin/            # Admin panel
├── components/
│   ├── AddEventModal.tsx # Create medical event
│   └── EditEventModal.tsx# Edit medical event
├── lib/
│   ├── api.ts            # Typed fetch wrapper (events, users, admin)
│   ├── auth-client.ts    # better-auth browser client
│   └── auth.ts           # better-auth server instance
└── app/globals.css       # Tailwind v4, dark theme, glassmorphism utilities
```

## Key Features

- **7 Event Types** — Appointments, Medications, Vaccinations, Lab Results, Surgeries, Symptoms, Other Notes
- **Timeline View** — Chronological feed with color-coded type badges, status indicators, severity gauges, and vital metrics (BP, glucose, temperature, weight, heart rate)
- **Search & Filter** — Full-text search across title/notes/doctor/location, category filter, sort by date
- **Status Tracking** — Each event can be `scheduled`, `ongoing`, or `completed`
- **Severity Levels** — Symptoms can be tagged `mild`, `moderate`, or `severe`
- **User Profiles** — Editable name, avatar upload, role display
- **Admin Panel** — User management (promote/demote/delete), global event log, dashboard statistics
- **Auth Guards** — Protected routes redirect to login; admin routes enforce role check

## Authentication

- Built on **better-auth** with email/password
- Sessions managed server-side; frontend uses `useSession()` hook from `better-auth/react`
- Routes are proxied: `/api/auth/*` → backend Express server
- Custom `role` field added to user model for admin authorization

## API Integration

All API calls go through a typed wrapper in `src/lib/api.ts`:

```typescript
import { medicalEventsApi, userApi, adminApi } from "@/lib/api";

// Events
const events = await medicalEventsApi.getEvents();
await medicalEventsApi.createEvent(data);

// Profile
const profile = await userApi.getProfile();

// Admin (requires admin role)
const stats = await adminApi.getStats();
```

The frontend calls relative paths (`/api/events`), which Next.js rewrites to the backend. See `next.config.ts` for proxy configuration.

## Environment Variables

| Variable                  | Required | Purpose                                      |
| ------------------------- | -------- | -------------------------------------------- |
| `MONGODB_URI`             | Yes      | MongoDB connection string (server-side auth) |
| `BETTER_AUTH_SECRET`      | Yes      | better-auth encryption secret                |
| `BETTER_AUTH_URL`         | Yes      | Auth base URL (http://localhost:3000)         |
| `NEXT_PUBLIC_BACKEND_URL` | No       | Override API proxy target                    |

## Scripts

| Command           | Description                     |
| ----------------- | ------------------------------- |
| `npm run dev`     | Start development server (port 3000) |
| `npm run build`   | Production build                |
| `npm run lint`    | Run ESLint (flat config)        |

## Design System

- **Dark mode only** — applied via `className="dark"` on `<html>`
- **Glassmorphism** — semi-transparent cards with backdrop blur and subtle borders (`glass` utility class)
- **Gradient accents** — teal/blue gradients for buttons, headers, and decorative background orbs
- **Event colors** — blue (appointment), emerald (medication), teal (vaccination), purple (lab), rose (surgery), amber (symptom), zinc (other)

## Deployment

The frontend is designed to deploy on **Vercel**. API requests in production route to `https://medical-backend-murex.vercel.app` via the same rewrite mechanism.
