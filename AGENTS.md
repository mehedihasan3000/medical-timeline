# Medical Timeline — Agent Guide

## Dev commands

```bash
# Run both (root)
npm run dev

# Or individually
npm run dev:backend   # Express → port 5000, ts-node-dev --respawn --transpile-only
npm run dev:frontend  # Next.js → port 3000

# Build (run inside backend/ or frontend/)  
npm run build
npm run lint          # frontend only — ESLint flat config (eslint.config.mjs)
```

No test suite exists.

## Architecture

```
root/                  # npm scripts orchestrate both packages via --prefix (no workspaces)
  backend/             # Express + better-auth + MongoDB
    src/index.ts       # entry — exports default app (DO NOT call app.listen(); Vercel serverless)
                       # ESM ("type": "module"), ts-node-dev for hot reload
    vercel.json        # deployed on Vercel as @vercel/node function
  frontend/            # Next.js 16 App Router + Tailwind CSS 4
    src/lib/api.ts     # typed fetch wrapper for /api/*
    src/lib/auth-client.ts  # better-auth/react client
    src/lib/auth.ts    # better-auth server-side (used by API routes if any)
```

## Key wiring

- **API proxy**: `next.config.ts` rewrites `/api/:path*` → backend (dev: `localhost:5000`, prod: `https://medical-backend-murex.vercel.app`)
- **Auth**: better-auth lives on Express backend (`/api/auth/*`). Frontend uses `better-auth/react` with `baseURL: window.location.origin` (rewrites handle routing).
- **DB**: MongoDB — single database `medical-timeline-agentcode`, collections `events` + better-auth internal tables.

## Framework quirks

- **Next.js 16** — may have breaking changes. Read `node_modules/next/dist/docs/` before writing code.
- **Tailwind CSS 4** — uses `@tailwindcss/postcss` plugin (v4 syntax, not v3 `tailwind.config`)
- **React 19** — React Compiler enabled (`reactCompiler: true` in next.config.ts)
- **better-auth v1** — `createAuthClient()` on client, `betterAuth({ database: mongodbAdapter(...) })` on server
- **Path alias**: `@/*` → `./src/*`
- **Backend ESM**: `"type": "module"` — use `import`/`export`, no `require`

## Backend gotchas

- `better-auth` handler (`toNodeHandler(auth)`) must be mounted **before** `express.json()` on `/api/auth/*`
- CORS origin reads `NEXT_PUBLIC_APP_URL` env var
- MongoDB client is cached across Vercel warm invocations (module-level lazy singleton pattern)
- Env vars in `backend/.env`: `PORT`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`

## Style

- Dark mode (`class="dark"` on `<html>`), glassmorphism UI, teal/blue gradients
- UI built with [@heroui/react](https://heroui.com) + [@gravity-ui/icons](https://gravity-ui.com/icons)
