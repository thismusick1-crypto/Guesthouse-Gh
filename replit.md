# Ghana Guesthouse Directory

A premium travel directory where users can browse and contact guesthouses across all regions of Ghana, with a secure admin panel for managing listings.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/ghana-guesthouse run dev` — run the frontend (port 19793)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/guesthouses.ts` — DB schema
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middlewares/adminAuth.ts` — Admin session management
- `artifacts/ghana-guesthouse/src/pages/` — All frontend pages
- `artifacts/ghana-guesthouse/src/components/` — Shared UI components

## Architecture decisions

- Admin auth uses in-memory sessions with a Bearer token (stored in localStorage). Simple and effective for a single-admin use case.
- Token sent via `Authorization: Bearer <token>` header using the shared `setAuthTokenGetter` from `@workspace/api-client-react`.
- Guesthouse images and amenities stored as JSONB arrays in Postgres.
- All API routes follow the OpenAPI spec; Orval generates typed React Query hooks and Zod validators.

## Product

- **Public**: Browse guesthouses by region/city/price/rating, view full details with image gallery and amenities, call directly or WhatsApp from mobile.
- **Admin** (username: `admin`, password: `ghana2024`): Login, dashboard with stats and charts, manage all listings (add/edit/delete/feature). Admins can upload photos directly from their computer via presigned GCS URLs.

## Image Upload

Images are stored in Replit Object Storage (GCS). Upload flow:
1. Admin clicks "Upload Photos" on the listing form
2. Frontend requests a presigned PUT URL from `POST /api/storage/uploads/request-url`
3. File is uploaded directly to GCS via the presigned URL
4. The resulting `/api/storage/objects/...` URL is appended to the images list
5. Images are saved to the DB as a JSONB array when the listing is saved

## User preferences

- Ghana-inspired palette: white backgrounds, gold accents, dark forest green headers.
- No emojis in the UI.

## Gotchas

- Admin default credentials: username `admin`, password `ghana2024`. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars to override.
- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Run `pnpm --filter @workspace/db run push` after changing the DB schema.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
