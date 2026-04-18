# HealthCoord — Database Schema

## Table of Contents

1. [Overview](#1-overview)
2. [ER Diagram](#2-er-diagram)
3. [Table Reference](#3-table-reference)
4. [Design Decisions](#4-design-decisions)

---

## 1. Overview

**Database:** PostgreSQL 15  
**ORM:** Prisma 5  
**Schema:** `public`

All tables use UUIDs as primary keys for security (no sequential ID enumeration) and distributed generation compatibility.

---

## 2. ER Diagram

```mermaid
erDiagram
    User {
        uuid id PK
        string email UK
        string passwordHash
        enum role
        enum status
        string firstName
        string lastName
        string phone
        datetime lastLoginAt
        int loginAttempts
        datetime lockedUntil
        boolean emailVerified
        string refreshTokenHash
    }

    Clinic {
        uuid id PK
        string name
        string npi UK
        string address
        string city
        string state
        boolean isActive
        boolean isMultiLocation
        uuid parentClinicId FK
    }

    ClinicUser {
        uuid id PK
        uuid userId FK
        uuid clinicId FK
        string title
        boolean isAdmin
    }

    Vendor {
        uuid id PK
        string name
        string npi UK
        string[] serviceAreas
        string[] specialties
        float averageRating
        int totalOrders
    }

    VendorUser {
        uuid id PK
        uuid userId FK
        uuid vendorId FK
        boolean isAdmin
    }

    Patient {
        uuid id PK
        uuid userId FK
        uuid clinicId FK
        string firstName
        string lastName
        date dateOfBirth
        string mrn UK
        json emergencyContact
    }

    Order {
        uuid id PK
        string orderNumber UK
        enum status
        uuid clinicId FK
        uuid vendorId FK
        uuid patientId FK
        uuid createdByUserId FK
        string equipmentType
        string[] hcpcsCodes
        string[] diagnosisCodes
        string urgency
        float estimatedCost
        string trackingNumber
    }

    OrderStatusHistory {
        uuid id PK
        uuid orderId FK
        enum status
        uuid changedById FK
        string notes
        datetime createdAt
    }

    InsuranceRecord {
        uuid id PK
        uuid patientId FK
        uuid orderId FK
        string primaryPayerName
        string primaryPolicyNumber
        enum status
        datetime verifiedAt
        float deductible
        boolean priorAuthRequired
    }

    Document {
        uuid id PK
        string s3Key
        string s3Bucket
        enum documentType
        uuid uploadedById FK
        uuid patientId FK
        uuid orderId FK
        boolean isEncrypted
    }

    Message {
        uuid id PK
        string threadId
        uuid senderId FK
        uuid orderId FK
        string content
        boolean isEncrypted
    }

    MessageRecipient {
        uuid id PK
        uuid messageId FK
        uuid recipientId FK
        enum status
        datetime readAt
    }

    Notification {
        uuid id PK
        uuid userId FK
        enum type
        string title
        string body
        boolean isRead
    }

    AuditLog {
        uuid id PK
        uuid userId FK
        string action
        string resourceType
        string resourceId
        string ipAddress
        json oldValues
        json newValues
        string severity
        datetime createdAt
    }

    Invoice {
        uuid id PK
        string invoiceNumber UK
        uuid orderId FK UK
        uuid vendorId FK
        enum status
        float totalAmount
        float balanceDue
        json lineItems
    }

    InventoryItem {
        uuid id PK
        uuid vendorId FK
        string name
        string hcpcsCode
        int quantityOnHand
        float retailPrice
    }

    Appointment {
        uuid id PK
        uuid patientId FK
        string title
        datetime scheduledAt
        string status
    }

    User ||--o| ClinicUser : "has"
    User ||--o| VendorUser : "has"
    User ||--o| Patient : "linked to"
    Clinic ||--o{ ClinicUser : "has"
    Clinic ||--o{ Patient : "has"
    Clinic ||--o{ Order : "creates"
    Clinic ||--o| Clinic : "sub-locations"
    Vendor ||--o{ VendorUser : "has"
    Vendor ||--o{ Order : "fulfills"
    Vendor ||--o{ InventoryItem : "stocks"
    Vendor ||--o{ Invoice : "issues"
    Patient ||--o{ Order : "has"
    Patient ||--o{ InsuranceRecord : "has"
    Patient ||--o{ Document : "has"
    Patient ||--o{ Appointment : "has"
    Order ||--o{ OrderStatusHistory : "tracks"
    Order ||--o{ InsuranceRecord : "covered by"
    Order ||--o{ Document : "has"
    Order ||--o{ Message : "referenced in"
    Order ||--o| Invoice : "billed as"
    Message ||--o{ MessageRecipient : "sent to"
    User ||--o{ Notification : "receives"
    User ||--o{ AuditLog : "generates"
```

---

## 3. Table Reference

### `users`
Core user authentication table. Passwords stored as argon2 hashes. Refresh token stored as hash (never plaintext).

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| email | VARCHAR UNIQUE | Lowercased at application layer |
| password_hash | VARCHAR | argon2id hash |
| role | ENUM | ADMIN, CLINIC_USER, VENDOR_USER, PATIENT |
| status | ENUM | PENDING_APPROVAL, ACTIVE, SUSPENDED, DEACTIVATED |
| login_attempts | INT | Brute force protection counter |
| locked_until | TIMESTAMP | Account lockout expiry |
| refresh_token_hash | VARCHAR | Argon2 hash, nulled on logout |
| two_factor_secret | VARCHAR | TOTP secret (encrypted at app layer) |

### `clinics`
Healthcare provider organizations. Supports multi-location hierarchy via `parent_clinic_id`.

### `vendors`
DME supplier organizations. `service_areas` is a string array of state codes.

### `patients`
PHI (Protected Health Information) table. Access controlled at service layer by clinic membership.

**Important:** The `mrn` (Medical Record Number) is unique and indexed. The `emergency_contact` column uses JSONB for flexibility.

### `orders`
Core business entity. Implements the 13-status state machine defined in `OrdersService.statusTransitions`.

**Key indexes:**
- `(clinic_id)` — for clinic-scoped queries
- `(vendor_id)` — for vendor-scoped queries
- `(patient_id)` — for patient history
- `(status)` — for status filtering
- `(created_at)` — for sorting and analytics

### `order_status_history`
Immutable append-only log of every status change. `changed_by_id` is the user who made the change. `metadata` (JSONB) can store additional context (e.g., tracking numbers, notes).

### `insurance_records`
Stores primary and secondary insurance for a patient. Can be linked to a specific order. Verification workflow updates `status`, `verified_at`, and `verified_by_id`.

### `documents`
Metadata for files stored in S3. The actual file is never stored in the database. `s3_key` is the S3 object key. `is_encrypted` reflects S3 SSE-AES256.

### `messages`
Threaded messaging. `thread_id` is a UUID grouping related messages. `is_encrypted` flag for future E2E encryption support.

### `audit_logs`
Immutable, append-only audit trail. `old_values` and `new_values` are JSONB. This table should **never have DELETE or UPDATE** permissions granted to the application user.

### `invoices`
One invoice per order (enforced via unique constraint on `order_id`). `line_items` is JSONB array of `{ description, hcpcsCode, quantity, unitPrice }`.

---

## 4. Design Decisions

### UUID Primary Keys
All PKs are UUID v4 (generated at application layer). This prevents sequential ID enumeration attacks and is compatible with distributed systems.

### JSONB for Flexible Data
`emergency_contact`, `metadata`, `old_values`, `new_values`, `line_items`, and `attachments` use JSONB for schema flexibility without requiring migrations for every field addition.

### Soft Deletes vs Hard Deletes
- `isActive` boolean on clinics, vendors, patients, inventory — prefer deactivation over deletion
- Audit logs and status history are never deleted
- Users are deactivated, never deleted (maintains FK integrity of audit logs)

### Row-Level Access Control
The application enforces access control in service methods (not at the DB level). For stronger isolation, PostgreSQL Row Level Security (RLS) policies could be added in a future iteration.

### PHI Handling
Patient fields (`firstName`, `lastName`, `dateOfBirth`, `mrn`) are not encrypted at the column level in this implementation. For maximum HIPAA alignment, these fields should use application-level field encryption (AES-256-GCM) with key management (AWS KMS).

The `ENCRYPTION_KEY` environment variable provides the key for this purpose and the implementation hook is in place via the `isEncrypted` flags on documents and messages.
