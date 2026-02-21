# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

T3 Stack application (create-t3-app v7.40.0) using Next.js 15, tRPC v11, Prisma, NextAuth v5 (beta), Tailwind CSS v4, and React 19.

## Commands

- **Dev server:** `npm run dev` (uses Turbopack)
- **Build:** `npm run build`
- **Lint + typecheck:** `npm run check`
- **Lint only:** `npm run lint` (fix: `npm run lint:fix`)
- **Typecheck only:** `npm run typecheck`
- **Format check:** `npm run format:check`
- **Format write:** `npm run format:write`
- **DB push schema:** `npm run db:push`
- **DB migrate (dev):** `npm run db:generate`
- **DB migrate (deploy):** `npm run db:migrate`
- **DB GUI:** `npm run db:studio`
- **Skip env validation:** prefix with `SKIP_ENV_VALIDATION=1`

## Architecture

### tRPC (API Layer)

- **Router definition:** `src/server/api/routers/` — each file exports a router, registered in `src/server/api/root.ts` via `appRouter`
- **Procedures:** `publicProcedure` (unauthenticated) and `protectedProcedure` (requires session) from `src/server/api/trpc.ts`
- **Client-side usage:** `import { api } from "~/trpc/react"` — standard React Query hooks (`useQuery`, `useMutation`, `useSuspenseQuery`)
- **Server-side usage (RSC):** `import { api, HydrateClient } from "~/trpc/server"` — direct `await api.router.procedure()` calls, wrap client components in `<HydrateClient>` for prefetched data
- **Transformer:** SuperJSON (handles Dates, Maps, etc. automatically)

### Auth

- NextAuth v5 beta with Discord provider, Prisma adapter
- `src/server/auth/index.ts` exports `auth`, `handlers`, `signIn`, `signOut`
- Session augmented with `user.id` — extend the `Session` type in `src/server/auth/config.ts`

### Database

- Prisma with SQLite (`file:./db.sqlite`)
- Generated client output: `generated/prisma/` (excluded from tsconfig)
- DB client singleton: `src/server/db.ts` (imported as `db`)

### Environment Variables

- Schema validated via `@t3-oss/env-nextjs` in `src/env.js`
- Required: `AUTH_DISCORD_ID`, `AUTH_DISCORD_SECRET`, `DATABASE_URL`
- `AUTH_SECRET` required only in production
- Add new env vars to both `src/env.js` schema and `.env.example`

## Conventions

- Path alias: `~/` maps to `src/`
- Use `type` keyword for type-only imports: `import { type Foo } from "bar"`
- Client components in `src/app/_components/` (underscore prefix = not a route)
- ESM throughout (`"type": "module"` in package.json)
- Prettier with tailwindcss plugin for class sorting
