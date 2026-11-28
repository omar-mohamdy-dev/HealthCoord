# HealthCoord

HealthCoord is a healthcare workflow prototype for coordinating durable medical equipment orders. Clinic staff can create an order, record its insurance status, and track it through fulfillment. Vendor users can view assigned orders and update shipment status.

## What to explore

- **Order workflow.** Create an order for a synthetic patient and follow its status history through assignment and fulfillment.
- **Role-based access.** Compare the clinic and vendor dashboards. The NestJS API includes JWT authentication and role checks.
- **Data model.** Follow relationships among patients, orders, insurance records, shipments, and audit events in the Prisma schema.

Use synthetic records and documents for demonstrations. The project has not been independently validated for clinical use or compliance.

## Architecture

| Layer | Source | Purpose |
| --- | --- | --- |
| Web app | [frontend/](frontend/) | Next.js and TypeScript dashboards, forms, and API client |
| API | [backend/src/modules/](backend/src/modules/) | NestJS endpoints for orders, insurance, documents, and shipments |
| Database | [backend/prisma/](backend/prisma/) | PostgreSQL schema, migrations, and example data |

## Local development

Requirements: Node.js 20, pnpm, and PostgreSQL. Use a fresh local database. In backend/.env set DATABASE_URL, JWT_SECRET, and JWT_REFRESH_SECRET using local values and unique development secrets. Set NEXT_PUBLIC_API_URL=http://localhost:3001/api in frontend/.env.local.

In the backend directory, run pnpm install --frozen-lockfile, pnpm prisma generate, pnpm prisma migrate deploy, and pnpm start:dev. In a second terminal, run pnpm install --frozen-lockfile and pnpm dev from the frontend directory.

Open [the local web app](http://localhost:3000) or [Swagger in development mode](http://localhost:3001/api/docs). The optional Prisma seed initializes demonstration records. Review it before running pnpm prisma:seed against a fresh local database. Document uploads require a separate S3-compatible storage configuration.

See the [architecture notes](docs/architecture.md), [API routes](docs/api.md), and [data model](docs/database.md).
