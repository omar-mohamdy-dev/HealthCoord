<div align="center">

# HealthCoord

### Enterprise Healthcare Coordination Platform

> Designed for real-world healthcare coordination, scalability, and secure data handling.

A full-stack, HIPAA-aligned SaaS platform built to streamline Durable Medical Equipment (DME) order management, insurance verification, and care coordination between clinics, vendors, and patients.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=flat-square&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## 🌐 Live Demo

🔗 https://health-coord.vercel.app  

> Backend deployment in progress — API features may be limited.

---

## Overview

HealthCoord is a production-grade healthcare coordination platform that digitizes the end-to-end DME order lifecycle — from physician prescription to doorstep delivery. The platform serves three distinct user roles (Clinics, Vendors, Patients) under a unified RBAC system, with real-time order tracking, insurance verification workflows, encrypted document management, and HIPAA-aligned security throughout.

---

## 🧠 Engineering Highlights

- Modular backend architecture using NestJS modules
- Type-safe development with TypeScript and Prisma ORM
- RBAC-based authorization enforced at API level
- Clean separation between frontend and backend layers
- Designed for real-world healthcare workflows

---

## Features

### Order Management
- **10-step guided order wizard** with field validation, draft autosave to localStorage, and step-by-step progression
- Real-time order status tracking with a visual progress pipeline (Submitted → Insurance → Approved → Vendor → Processing → Shipped → Delivered)
- Multi-tab order detail view: Overview, Clinical, Timeline, Documents, Notes
- Vendor assignment and acceptance workflow
- Urgency triage (Routine / Urgent / STAT)
- Full audit trail with timestamped status history

### Insurance Verification
- Insurance record management linked to orders and patients
- Prior authorization tracking
- Status workflow: Pending → Submitted → Approved / Denied / Requires Info
- Insurance coverage and patient responsibility financial breakdown

### Document Management
- Drag-and-drop file upload with real-time progress indicator
- AES-256 encrypted storage (AWS S3-compatible)
- Document type classification (Prescription, Insurance Card, Prior Auth, Lab Result, Clinical Note, Invoice, Delivery Confirmation)
- Signed download URLs, search, and type filtering

### Messaging
- Threaded, order-linked secure messaging between clinics and vendors
- Inbox with unread counts and date-grouped message history
- Auto-resizing compose area, keyboard shortcuts (Enter to send)
- HIPAA-aligned end-to-end encrypted message storage

### Analytics Dashboard
- Real-time KPI tiles: total orders, active orders, revenue, pending approvals
- Order trend area charts with 7/14/30-day range selectors
- Order status donut chart with live counts
- Top vendors performance ranking
- Role-scoped views (Admin sees system-wide; Clinic/Vendor see their own data)

### Patient Management
- Full patient demographic records with MRN tracking
- Linked order history and insurance records per patient
- Clinic-scoped access control

### Role-Based Access Control (RBAC)
| Role | Access |
|------|--------|
| **Admin** | Full system access, user management, all clinics and vendors |
| **Clinic User** | Own clinic's patients, orders, documents, messages |
| **Vendor User** | Assigned orders, inventory, shipments |
| **Patient** | Own orders and documents only |

---

## Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| Next.js 14 (App Router) | React framework with server components |
| React 18 + TypeScript | UI layer with strict type safety |
| Tailwind CSS 3.4 | Utility-first styling with custom design tokens |
| Zustand + persist | Client-side auth state with localStorage hydration |
| TanStack Query v5 | Server state, caching, background refetch |
| React Hook Form + Zod | Type-safe form validation |
| Recharts | Analytics charts (Area, Pie, custom tooltips) |
| Radix UI | Accessible component primitives |
| Lucide React | Icon system |
| Sonner | Toast notifications |

### Backend
| Technology | Purpose |
|-----------|---------|
| NestJS 10 | Modular Node.js framework |
| TypeScript | Full type safety across the API |
| PostgreSQL 15 | Primary relational database |
| Prisma ORM | Type-safe database client + migrations |
| JWT (Access + Refresh) | Stateless authentication |
| Argon2 | Password hashing |
| AWS S3 | Encrypted document storage |
| Multer | Multipart file upload handling |
| Swagger / OpenAPI | Auto-generated API documentation |
| Winston | Structured application logging |

### Infrastructure
| Technology | Purpose |
|-----------|---------|
| Docker + Docker Compose | Containerized local and production deployment |
| Redis | Rate limiting and session management |
| Nodemailer | Transactional email (SMTP-compatible) |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  Next.js 14 App Router  ·  React 18  ·  TailwindCSS        │
│  Zustand (auth)  ·  TanStack Query (server state)          │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS / REST API
┌────────────────────────▼────────────────────────────────────┐
│                    NestJS API Server                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  Orders  │ │Patients  │ │Insurance │ │  Documents   │  │
│  ├──────────┤ ├──────────┤ ├──────────┤ ├──────────────┤  │
│  │ Messages │ │Analytics │ │  Users   │ │Notifications │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
│  JWT Auth · RBAC Guards · Audit Logging · Rate Limiting     │
└──────────┬─────────────────────────────────┬───────────────┘
           │                                 │
┌──────────▼──────────┐           ┌──────────▼──────────┐
│   PostgreSQL 15     │           │      AWS S3          │
│   Prisma ORM        │           │  AES-256 Encrypted   │
│   (Primary Store)   │           │  Document Storage    │
└─────────────────────┘           └─────────────────────┘
```

---

## Project Structure

```
healthcoord/
├── frontend/                    # Next.js 14 application
│   └── src/
│       ├── app/
│       │   ├── (public)/        # Login, Register pages
│       │   └── (dashboard)/     # Protected app pages
│       │       ├── dashboard/   # KPI overview + pending actions
│       │       ├── orders/      # Order list, new (10-step wizard), detail
│       │       ├── patients/    # Patient list and profiles
│       │       ├── analytics/   # Charts and metrics
│       │       ├── documents/   # File management
│       │       ├── messages/    # Threaded messaging
│       │       └── settings/    # Profile and security settings
│       ├── components/
│       │   ├── layout/          # Sidebar, Topbar
│       │   └── ui/              # Reusable component library
│       ├── lib/                 # API client, utilities
│       ├── store/               # Zustand auth store
│       └── types/               # TypeScript interfaces
│
├── backend/                     # NestJS API server
│   ├── src/
│   │   ├── common/              # Guards, filters, interceptors, decorators
│   │   └── modules/
│   │       ├── auth/            # JWT auth, login, register, refresh
│   │       ├── orders/          # Order CRUD, status machine, assignment
│   │       ├── patients/        # Patient management
│   │       ├── insurance/       # Insurance verification workflow
│   │       ├── documents/       # S3 upload, signed URLs
│   │       ├── messages/        # Threaded messaging
│   │       ├── analytics/       # Dashboard stats, trend queries
│   │       ├── notifications/   # In-app notification system
│   │       ├── users/           # User management
│   │       ├── clinics/         # Clinic management
│   │       ├── vendors/         # Vendor management + inventory
│   │       ├── invoices/        # Invoice lifecycle
│   │       ├── shipments/       # Shipment tracking
│   │       ├── audit/           # Audit log
│   │       └── support-requests/
│   └── prisma/
│       ├── schema.prisma        # Full database schema (20+ models)
│       └── seed.ts              # Development seed data
│
├── docs/                        # Architecture and API documentation
└── docker-compose.yml           # Full-stack Docker setup
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- pnpm (`npm install -g pnpm`)

### 1. Clone the repository

```bash
git clone https://github.com/omar-mohamdy-dev/HealthCoord.git
cd HealthCoord
```

### 2. Backend setup

```bash
cd backend
pnpm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your database URL, JWT secrets, S3 credentials

# Run database migrations
pnpm prisma migrate dev

# Seed development data
pnpm prisma db seed

# Start the API server (http://localhost:3001)
pnpm start:dev
```

### 3. Frontend setup

```bash
cd frontend
pnpm install

# Copy environment variables
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Start the dev server (http://localhost:3000)
pnpm dev
```

### 4. Open the app

Navigate to **http://localhost:3000** and log in with a seeded account:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@healthcoord.dev` | `Admin123!` |
| Clinic | `clinic@healthcoord.dev` | `Clinic123!` |
| Vendor | `vendor@healthcoord.dev` | `Vendor123!` |
| Patient | `patient@healthcoord.dev` | `Patient123!` |

### Docker (full stack)

```bash
docker-compose up --build
```

---

## API Documentation

The API is self-documented via Swagger UI. With the backend running, visit:

```
http://localhost:3001/api/docs
```

---

## Security

- **Authentication**: JWT access tokens (15 min TTL) + refresh tokens (7 days), invalidated on logout
- **Passwords**: Argon2id hashing (OWASP recommended)
- **Authorization**: NestJS Guards enforce role-based access on every route
- **Document storage**: AES-256 server-side encryption on S3
- **Rate limiting**: IP-based rate limiting on all auth endpoints
- **Audit logging**: Every create/update/delete action logged with user, IP, timestamp
- **Account security**: Account lockout after 5 failed login attempts
- **HIPAA alignment**: Technical safeguards implemented; BAA and compliance officer required for full legal compliance

---

## 🎯 Project Vision

HealthCoord aims to evolve into a production-ready healthcare SaaS platform focused on scalability, real-time coordination, and enterprise-grade security.

Future improvements:
- Backend cloud deployment (AWS / Railway)
- Real-time updates (WebSockets)
- Advanced analytics and reporting
- Production-level HIPAA compliance
  
---

## License

All rights reserved.

This code is provided for viewing purposes only.  
You may not copy, modify, or distribute this project without permission.

---

<div align="center">
  Built with Next.js · NestJS · PostgreSQL · TypeScript
</div>

---

