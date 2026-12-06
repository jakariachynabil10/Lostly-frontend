# Lostly Frontend

Next.js 14, TypeScript, Tailwind, and TanStack Query client for Lostly.

## Setup

1. Install Node.js 20 and run `npm ci`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` locally.
4. Run `npm run dev`; open `http://localhost:3000`.

## Scripts

`npm run dev`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm start`.

## Environment variables

| Name | Purpose | Required | Example |
|---|---|---:|---|
| NEXT_PUBLIC_API_URL | Backend API base URL | yes | `http://localhost:5000/api` |

Never put credentials or private keys in `NEXT_PUBLIC_*` variables.
