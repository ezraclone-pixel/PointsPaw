# PointsPaw

A Telegram Mini App where Myanmar users earn points by playing games, logging in daily, completing tasks, and inviting friends — then withdraw points as real money via KPay, WavePay, CBPay, or USDT.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/tg-app run dev` — run the frontend (port 23764)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- **OpenAPI spec**: `lib/api-spec/openapi.yaml`
- **DB schema**: `lib/db/src/schema/`
- **API routes**: `artifacts/api-server/src/routes/`
- **Auth middleware**: `artifacts/api-server/src/middlewares/auth.ts`
- **Frontend pages**: `artifacts/tg-app/src/pages/`
- **Auth context**: `artifacts/tg-app/src/contexts/AuthContext.tsx`
- **Theme/CSS**: `artifacts/tg-app/src/index.css`

## Architecture decisions

- Token auth using base64-encoded JSON (simple, no JWT library needed for MVP). Replace with proper JWT before production.
- Telegram initData is parsed but not verified server-side (no bot token). Add HMAC verification before production.
- Points are integers in the DB. Exchange rate to MMK should be defined before enabling withdrawals.
- Daily login streak is calculated by checking consecutive dates in `daily_logins` table.
- Referral bonus (500 pts) is awarded to referrer when new user registers using their code.

## Product

- **Home**: Points balance, streak, rank, quick action buttons
- **Game**: Tap game — 5 plays/day, 50+ bonus points per play based on score
- **Tasks**: Join channels, follow, watch, share — each earns points once
- **Daily Login**: 7-day calendar, streak rewards (100–500 pts)
- **Referral**: Unique referral link/code, 500 pts per invited friend
- **Leaderboard**: Top 50 users ranked by points, current user's rank shown
- **Withdraw**: KPay / WavePay / CBPay / USDT, min 1,000 pts, history shown
- **Profile**: User stats, referral code, quick links

## User preferences

- Target audience: Myanmar people using Telegram
- UI language: English (with Myanmar payment methods: KPay, WavePay, CBPay)
- Dark theme with gold (#f5c842) accent

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Always run `pnpm --filter @workspace/db run push` after changing DB schema
- The auth token is stored in `localStorage` as `"auth_token"`
- In dev (no Telegram), the auth uses a test user with telegramId=123456789
- Minimum withdrawal is 1,000 points

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
