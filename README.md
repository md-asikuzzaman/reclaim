# ReClaim – Campus Lost & Found Portal

ReClaim is a university Web Database Programming project for reporting lost items, sharing found items, and handling claims or found matches through a campus portal.

## Features

- Credentials registration, login, and logout using Auth.js.
- `USER` and `ADMIN` roles with server-side authorization.
- Public item search, type/category/status filters, pagination, and item details.
- USER item create, edit, and delete with Cloudinary image storage.
- Response rules for claims and found matches, including owner review and item resolution.
- Student dashboard for posts, responses, and profile details.
- Admin dashboard for live statistics, user account status, and item moderation.
- Responsive layouts built with Tailwind CSS and shadcn/ui components.

## Technology

- Next.js App Router, React, TypeScript
- MongoDB with Prisma ORM (the existing [`schema.prisma`](./prisma/schema.prisma) is the source of truth)
- Auth.js Credentials, bcryptjs, Zod
- TanStack React Query
- Tailwind CSS v4, shadcn/ui, Base UI, Lucide
- Cloudinary signed server-side image uploads

> The existing Prisma datasource is MongoDB. PostgreSQL is not configured in this repository, so the schema was preserved rather than replaced.

## Setup

Use Node.js 20+ and pnpm.

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Copy `.env.example` to `.env` if you do not already have an environment file. If you already have `.env`, preserve its existing database and Cloudinary values and add any missing variables:

   ```env
   DATABASE_URL="mongodb+srv://..."
   AUTH_SECRET="<a random secret>"
   CLOUDINARY_CLOUD_NAME=""
   CLOUDINARY_API_KEY=""
   CLOUDINARY_API_SECRET=""
   CLOUDINARY_UPLOAD_FOLDER="reclaim/items"
   ```

   Generate an Auth.js secret with:

   ```bash
   openssl rand -base64 32
   ```

   `CLOUDINARY_UPLOAD_PRESET` is not required: the server uses signed uploads with `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. Keep all credentials server-side and never commit `.env`.

3. Generate the Prisma client and apply the existing schema to MongoDB:

   ```bash
   pnpm db:generate
   pnpm db:push
   ```

4. Optionally add demo users, items, and a pending claim:

   Set `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` in `.env`, then run:

   ```bash
   pnpm db:seed
   ```

   The seed script creates `demo.admin@reclaim.local` and `demo.student@reclaim.local` only when those accounts do not already exist. It does not reset existing users or passwords.

5. Start the development server:

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## MongoDB transactions

Accepting a response and resolving an item are one Prisma transaction. MongoDB transactions require a replica set. MongoDB Atlas provides this; for local MongoDB, run a single-node replica set rather than a standalone server.

## Image uploads

- Item posts accept up to 3 images.
- JPEG, PNG, and WEBP are accepted, with a 5 MB maximum per image.
- The server checks MIME type, size, and file signature before upload.
- Cloudinary `secure_url` values are saved in `Item.imageUrls`; image bytes are never stored in MongoDB.
- Replaced and deleted images are removed from Cloudinary. If Cloudinary cleanup fails after a database change, the API reports a cleanup warning.

## Architecture

```text
React components
  → React Query hooks
  → frontend API services
  → Next.js Route Handlers
  → backend services
  → Prisma
  → MongoDB
```

UI components do not call Prisma or `fetch` directly. API handlers validate input and authenticate before calling backend services. Services enforce ownership and business rules. See [`docs/SRS.md`](./docs/SRS.md) and [`docs/diagrams.md`](./docs/diagrams.md) for requirements and diagrams.

## Validation

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

The API uses the standard `{ success, message, data, meta }` success envelope and `{ success: false, message, error }` error envelope. Useful manual checks include:

- `GET /api/items` for public browsing; invalid filters return `422`.
- `GET /api/admin` without a session returns `401`.
- `POST /api/items` without a session returns `401`.
- `POST /api/items` as an ADMIN returns `403`.
- `GET /api/responses` without a session returns `401`.

For the full demonstration checklist, see [`docs/SRS.md`](./docs/SRS.md).
