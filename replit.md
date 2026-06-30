# Green Riyadh Platform

A citizen tree-planting platform for Riyadh, Saudi Arabia. Goal: 10 million trees by 2030 via citizen + government collaboration.

## Architecture

| Layer | Location | Tech |
|---|---|---|
| Frontend | `artifacts/green-riyadh/` | React + Vite + Tailwind + shadcn/ui |
| API Server | `artifacts/api-server/` | Express 5 + Drizzle ORM |
| Database | PostgreSQL (Replit DB) | Drizzle schema in `lib/db/src/schema/` |
| API Client | `lib/api-client-react/` | Generated React Query hooks (orval) |
| Zod Schemas | `lib/api-zod/` | Generated from OpenAPI spec |
| OpenAPI Spec | `lib/api-spec/openapi.yaml` | Source of truth |

## Running the app

Both workflows must be running:
- `artifacts/api-server: API Server` — Express on port `$PORT`
- `artifacts/green-riyadh: web` — Vite dev server on port `$PORT`

## Auth

- Custom token-based auth (no Clerk/Replit Auth)
- Tokens stored in `localStorage` under key `token`
- `setAuthTokenGetter(() => localStorage.getItem('token'))` is called at module load in `AuthContext.tsx` — this wires all generated hooks to send `Authorization: Bearer <token>`
- Passwords hashed with SHA-256 + salt `gr_salt_2024`

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@greenriyadh.sa | admin123 |
| Verifier (UNRWA) | verifier@unrwa.sa | verify123 |
| Citizen | citizen1@example.com | citizen123 |

## Key features

- **Citizen**: Register, plant tree submission with photo URL, earn 10 pts per approved tree, badges at milestones
- **Verifier**: UNRWA dashboard — approve/reject pending submissions with notes
- **Admin**: Platform KPIs, user directory, district management, create planting locations
- **Public**: Map (Leaflet/OpenStreetMap), leaderboard, analytics, badges gallery
- **Bilingual**: Arabic (RTL) / English toggle, Noto Kufi Arabic + Inter fonts

## Gamification

- 10 points per approved tree
- Badges: Seedling (10 pts) → Sapling (50) → Tree Tender (100) → Grove Guardian (250) → Forest Champion (500) → Desert Warrior (1000) → City Guardian (2500) → Legend of Riyadh (5000)
- Citizens with ≥100 pts are eligible for physical rewards

## Regenerating API client

After changing `lib/api-spec/openapi.yaml`:
```
pnpm run codegen
```

## User preferences

- Full bilingual support (Arabic/English) throughout all pages
- Green desert kingdom aesthetic: forest green + warm desert gold
