# 🔍 ReClaim – Campus Lost & Found Portal

A modern university campus lost and found management platform built with Next.js, featuring item discovery, claim management, student dashboards, and administrative moderation.

**Live Demo:** [ReClaim](https://campus-reclaim.vercel.app)


## Overview

ReClaim provides a centralized platform for students to report lost items, share found belongings, and manage claims through a structured campus portal. It features role-based access control, item moderation, response management, and dedicated dashboards for students and administrators.

## Key Features

- **Item Discovery** — Browse and search lost and found items with category, type, status filters, and pagination.
- **Item Management** — Create, edit, and delete item posts with Cloudinary-powered image storage.
- **Claims & Found Matches** — Submit responses to reported items, review claims, and manage found matches through an owner approval workflow.
- **Student Dashboard** — Manage personal item posts, submitted responses, and profile information.
- **Admin Dashboard** — Monitor platform statistics, manage user account status, and moderate item listings.
- **Authentication & Authorization** — Secure credential-based authentication with role-based access control (Admin and User).
- **Image Management** — Secure server-side Cloudinary uploads with image validation and cleanup.
- **Responsive UI** — Mobile-friendly interface built with reusable components and modern UI patterns.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js App Router, React, TypeScript |
| UI & Styling | Tailwind CSS v4, shadcn/ui, Base UI, Lucide |
| State Management | TanStack React Query |
| Backend | Next.js Route Handlers |
| Database & ORM | MongoDB, Prisma ORM |
| Authentication | Auth.js (Credentials), bcryptjs |
| Validation | Zod |
| Image Management | Cloudinary |
| Deployment | Vercel |

## Demo Access

**🔑 Login Page:** [ReClaim Login](https://campus-reclaim.vercel.app/login)

**🔑 Admin Dashboard:** [Access Dashboard](https://campus-reclaim.vercel.app/admin)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@gmail.com` | `admin1234` |
| User 1 | `user1@gmail.com` | `user1234` |
| User 2 | `user2@gmail.com` | `user1234` |

## Architecture

ReClaim follows a service-oriented architecture to separate UI components, data fetching, API handling, and business logic.

```text
React Components
      ↓
TanStack React Query
      ↓
Frontend API Services
      ↓
Next.js Route Handlers
      ↓
Backend Services
      ↓
Prisma ORM
      ↓
MongoDB
```

## Team Members
| Full Name | Intake | ID |
|---|---|---|
| Md Asikuzzaman  | 45 | 20234203052 |
| Md Emon Hosen   | 45 | 20234203065 |
| Mahfuj Al Miron | 45 | 20234203089 |


## Getting Started

1. Clone the repository.
2. Install dependencies using `pnpm install`.
3. Configure the environment variables.
4. Generate Prisma Client using `pnpm db:generate`.
5. Apply the database schema using `pnpm db:push`.
6. Start the development server using `pnpm dev`.

**Note:** MongoDB Atlas or a MongoDB replica set is required for transaction-based operations.
