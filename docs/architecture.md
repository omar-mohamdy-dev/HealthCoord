# HealthCoord — Architecture Overview

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [Data Flow](#3-data-flow)
4. [Module Architecture](#4-module-architecture)
5. [Mermaid Diagrams](#5-mermaid-diagrams)
6. [Deployment Architecture](#6-deployment-architecture)
7. [Scalability Considerations](#7-scalability-considerations)

---

## 1. System Overview

HealthCoord is a **modular, multi-tenant SaaS platform** that coordinates Durable Medical Equipment (DME) ordering between three actor types:

| Actor | Role |
|-------|------|
| **Clinic / Provider** | Creates orders, manages patients, verifies insurance |
| **DME Vendor** | Accepts/rejects orders, processes and ships equipment |
| **Patient** | Views order status, uploads documents, messages support |

The platform is built on a **clean architecture** principle: each business domain is a self-contained module with its own service, controller, and DTO layer — all communicating through well-defined interfaces.

---

## 2. Technology Stack

### Backend
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Runtime | Node.js 20 | LTS, excellent async I/O for healthcare workflows |
| Framework | NestJS 10 | Modular DI, decorators, built-in pipe validation |
| Database | PostgreSQL 15 | ACID compliance, JSONB for metadata, mature |
| ORM | Prisma 5 | Type-safe queries, schema migrations, seed support |
| Auth | JWT (argon2) | Short-lived access tokens + refresh token rotation |
| File Storage | AWS S3 (abstracted) | AES-256 server-side encryption, signed URLs |
| Rate Limiting | @nestjs/throttler | Per-endpoint, configurable TTL/limit |
| Logging | Winston + nest-winston | Structured JSON logs, configurable levels |
| Documentation | Swagger/OpenAPI 3 | Auto-generated, interactive API docs |

### Frontend
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 14 (App Router) | SSR, file-based routing, React Server Components |
| Language | TypeScript | Full type safety across components and API calls |
| Styling | Tailwind CSS | Utility-first, consistent design tokens |
| State | Zustand + persist | Lightweight global state with localStorage hydration |
| Server State | TanStack Query v5 | Caching, background refetch, optimistic updates |
| Forms | React Hook Form + Zod | Performant forms with schema validation |
| Charts | Recharts | SVG-based, responsive analytics charts |

---

## 3. Data Flow

### Order Creation Flow

```
Clinic User → POST /api/orders
    ↓
ValidationPipe (DTO validation)
    ↓
JwtAuthGuard → RolesGuard (CLINIC_USER | ADMIN)
    ↓
OrdersService.create()
    ↓
PrismaService → PostgreSQL (create Order + OrderStatusHistory)
    ↓
AuditService.log() → AuditLog table
    ↓
TransformInterceptor → { success: true, data: {...} }
    ↓
HTTP 201 → Frontend React Query cache invalidation
```

### Status Transition Flow

```
Vendor accepts order → PATCH /api/orders/:id/status
    ↓
Status transition validation (state machine in OrdersService)
    ↓
Prisma update Order.status
    ↓
Create OrderStatusHistory entry
    ↓
AuditLog entry
    ↓
NotificationsService → create Notification records for:
    - All clinic users in the order's clinic
    - Patient (if they have a user account)
    - All vendor users (if status involves vendor)
    ↓
HTTP 200 → Client receives updated order
```

### Authentication Flow

```
POST /api/auth/login (email + password)
    ↓
LocalStrategy → argon2.verify(passwordHash, password)
    ↓
Account status check (PENDING / SUSPENDED / DEACTIVATED → 403)
    ↓
Lockout check (failed attempts → 15min lockout)
    ↓
Generate access token (15m) + refresh token (7d)
    ↓
Store refreshTokenHash (argon2) in DB
    ↓
Return { accessToken, refreshToken, user }
    ↓
Client stores in Zustand + localStorage
    ↓
All subsequent requests: Authorization: Bearer <accessToken>
    ↓
On 401: axios interceptor calls /auth/refresh automatically
```

---

## 4. Module Architecture

```
backend/src/
├── main.ts              # NestJS bootstrap, helmet, CORS, validation, swagger
├── app.module.ts        # Root module, imports all feature modules
├── prisma/
│   ├── prisma.module.ts # Global PrismaModule
│   └── prisma.service.ts # PrismaClient wrapper with lifecycle hooks
├── common/
│   ├── guards/          # JwtAuthGuard, RolesGuard
│   ├── decorators/      # @Public(), @Roles(), @CurrentUser()
│   ├── filters/         # HttpExceptionFilter (centralized error handling)
│   ├── interceptors/    # LoggingInterceptor, TransformInterceptor
│   └── middleware/      # LoggerMiddleware (request logging)
└── modules/
    ├── auth/            # JWT strategy, local strategy, login/register/refresh
    ├── users/           # CRUD, status management, password change
    ├── clinics/         # Clinic management, multi-location support
    ├── vendors/         # Vendor management, inventory
    ├── patients/        # Patient registry, PHI management
    ├── orders/          # Core order lifecycle, status machine
    ├── insurance/       # Insurance records, verification workflow
    ├── documents/       # S3 upload/download, signed URLs
    ├── messages/        # Threaded messaging, inbox
    ├── notifications/   # In-app notifications, read status
    ├── audit/           # Immutable audit log
    ├── analytics/       # Role-scoped dashboards, trend data
    └── invoices/        # Invoice generation, status management
```

---

## 5. Mermaid Diagrams

### System Context Diagram

```mermaid
graph TB
    Clinic[Clinic User<br/>Browser/App]
    Vendor[Vendor User<br/>Browser/App]
    Patient[Patient<br/>Browser/App]

    subgraph HealthCoord Platform
        FE[Next.js Frontend<br/>:3000]
        BE[NestJS API<br/>:3001]
        DB[(PostgreSQL<br/>:5432)]
        S3[(AWS S3<br/>Documents)]
        Cache[(Redis<br/>Rate Limiting)]
    end

    Email[Email SMTP<br/>Nodemailer]

    Clinic -->|HTTPS| FE
    Vendor -->|HTTPS| FE
    Patient -->|HTTPS| FE
    FE -->|REST API| BE
    BE -->|Prisma ORM| DB
    BE -->|AWS SDK| S3
    BE -->|throttle| Cache
    BE -->|SMTP| Email
```

### Order Status State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Order created
    DRAFT --> SUBMITTED: Clinic submits
    DRAFT --> CANCELLED: Clinic cancels

    SUBMITTED --> PENDING_INSURANCE: Insurance check initiated
    SUBMITTED --> CANCELLED
    SUBMITTED --> ON_HOLD

    PENDING_INSURANCE --> INSURANCE_APPROVED: Payer approves
    PENDING_INSURANCE --> INSURANCE_DENIED: Payer denies
    PENDING_INSURANCE --> ON_HOLD

    INSURANCE_APPROVED --> ASSIGNED_TO_VENDOR: Vendor assigned
    INSURANCE_APPROVED --> CANCELLED

    INSURANCE_DENIED --> PENDING_INSURANCE: Appeal / resubmit
    INSURANCE_DENIED --> CANCELLED

    ASSIGNED_TO_VENDOR --> VENDOR_ACCEPTED: Vendor accepts
    ASSIGNED_TO_VENDOR --> VENDOR_REJECTED: Vendor rejects

    VENDOR_REJECTED --> ASSIGNED_TO_VENDOR: Reassign
    VENDOR_REJECTED --> CANCELLED

    VENDOR_ACCEPTED --> PROCESSING: Vendor starts
    VENDOR_ACCEPTED --> CANCELLED

    PROCESSING --> SHIPPED: Vendor ships
    PROCESSING --> ON_HOLD

    SHIPPED --> DELIVERED: Confirmed delivery
    SHIPPED --> ON_HOLD

    DELIVERED --> [*]
    CANCELLED --> [*]

    ON_HOLD --> SUBMITTED: Resume
    ON_HOLD --> PROCESSING: Resume
    ON_HOLD --> CANCELLED
```

---

## 6. Deployment Architecture

### Production Setup (AWS)

```
Internet
    ↓
CloudFront CDN
    ↓
Vercel (Next.js Frontend)     ←→     ALB (Application Load Balancer)
                                          ↓
                                   ECS Fargate (NestJS containers)
                                    ├─ Task 1  ├─ Task 2
                                          ↓
                                   RDS PostgreSQL (Multi-AZ)
                                   ElastiCache Redis
                                   S3 (documents, AES-256)
```

---

## 7. Scalability Considerations

| Concern | Current Approach | Scale Path |
|---------|-----------------|------------|
| **API Throughput** | Single NestJS process | Horizontal scaling with ECS tasks behind ALB |
| **Database** | Single PostgreSQL | Read replicas, PgBouncer connection pooling |
| **File Uploads** | Direct API upload | Presigned S3 URLs (bypass API server) |
| **Notifications** | Synchronous DB write | Move to async queue (SQS → Lambda → push) |
| **Caching** | React Query stale time | Redis for shared DB result caching |
| **Real-time** | Polling (notifications) | WebSocket gateway (Socket.IO on NestJS) |
| **Multi-tenancy** | Row-level org scoping | PostgreSQL Row Level Security for stronger isolation |
