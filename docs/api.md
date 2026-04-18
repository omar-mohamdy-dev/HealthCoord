# HealthCoord — API Reference

**Base URL:** `https://api.healthcoord.com/api` (production)  
**Dev URL:** `http://localhost:3001/api`  
**Auth:** Bearer token (JWT) in `Authorization` header  
**Interactive Docs:** `/api/docs` (development only, Swagger UI)

---

## Authentication

All endpoints except `POST /auth/login`, `POST /auth/register`, and `POST /auth/refresh` require a valid Bearer token.

### Response Envelope
All responses are wrapped:
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-10-15T14:23:01.000Z"
}
```

Error responses:
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": ["email must be an email", "password too short"],
  "timestamp": "2024-10-15T14:23:01.000Z",
  "path": "/api/auth/login"
}
```

---

## Auth Endpoints

### POST /auth/register
Create a new user account (status: PENDING_APPROVAL).

**Request:**
```json
{
  "email": "clinic@example.com",
  "password": "SecurePass1!",
  "firstName": "Sarah",
  "lastName": "Johnson",
  "role": "CLINIC_USER",
  "phone": "(512) 555-0100"
}
```

**Response 201:**
```json
{
  "message": "Registration successful. Your account is pending approval.",
  "userId": "uuid"
}
```

---

### POST /auth/login
Authenticate and receive JWT tokens.

**Request:**
```json
{ "email": "clinic@healthcoord.dev", "password": "Clinic123!" }
```

**Response 200:**
```json
{
  "accessToken": "eyJhbG...",
  "refreshToken": "eyJhbG...",
  "user": {
    "id": "uuid",
    "email": "clinic@healthcoord.dev",
    "firstName": "Dr. Sarah",
    "lastName": "Johnson",
    "role": "CLINIC_USER",
    "status": "ACTIVE"
  }
}
```

---

### POST /auth/refresh
Rotate tokens using a valid refresh token.

**Request:** `{ "refreshToken": "eyJhbG..." }`  
**Response:** `{ "accessToken": "...", "refreshToken": "..." }`

---

### POST /auth/logout
Revoke refresh token. Requires Bearer token.

**Response:** `{ "message": "Logged out successfully" }`

---

### GET /auth/me
Get current user profile with org associations.

---

## Orders Endpoints

### POST /orders
**Roles:** ADMIN, CLINIC_USER  
Create a new DME order (status: DRAFT).

**Request:**
```json
{
  "clinicId": "uuid",
  "patientId": "uuid",
  "equipmentType": "WHEELCHAIR",
  "equipmentDescription": "Standard Manual Wheelchair 18\" seat",
  "hcpcsCodes": ["K0001"],
  "diagnosisCodes": ["M54.5"],
  "quantity": 1,
  "urgency": "ROUTINE",
  "prescribingPhysician": "Dr. Sarah Johnson",
  "prescribingNPI": "1234567890",
  "deliveryAddress": "789 Patient Lane",
  "deliveryCity": "Austin",
  "deliveryState": "TX",
  "deliveryZip": "78702",
  "estimatedCost": 450.00
}
```

---

### GET /orders
**All roles** (data scoped by role)  
Query params: `page`, `limit`, `status`, `search`, `urgency`, `startDate`, `endDate`, `sortBy`, `sortOrder`

**Response:**
```json
{
  "data": [...],
  "meta": { "total": 45, "page": 1, "limit": 20, "totalPages": 3 }
}
```

---

### GET /orders/:id
**All roles** (access controlled by role)

Returns full order with: patient, clinic, vendor, statusHistory, documents, insuranceRecords, invoice.

---

### PUT /orders/:id
**Roles:** ADMIN, CLINIC_USER  
Update order details. Only allowed when status is DRAFT or SUBMITTED.

---

### PATCH /orders/:id/status
**All roles** (transitions validated by state machine)

**Request:**
```json
{
  "status": "VENDOR_ACCEPTED",
  "notes": "Order accepted, estimated processing 2 days",
  "trackingNumber": "1Z999AA10123456784",
  "carrierName": "UPS"
}
```

**Valid transitions:**
- DRAFT → SUBMITTED | CANCELLED
- SUBMITTED → PENDING_INSURANCE | CANCELLED | ON_HOLD
- PENDING_INSURANCE → INSURANCE_APPROVED | INSURANCE_DENIED | ON_HOLD
- INSURANCE_APPROVED → ASSIGNED_TO_VENDOR | CANCELLED
- ASSIGNED_TO_VENDOR → VENDOR_ACCEPTED | VENDOR_REJECTED
- VENDOR_ACCEPTED → PROCESSING | CANCELLED
- PROCESSING → SHIPPED | ON_HOLD
- SHIPPED → DELIVERED | ON_HOLD

---

### POST /orders/:id/assign-vendor
**Roles:** ADMIN, CLINIC_USER

**Request:** `{ "vendorId": "uuid" }`

---

## Patients Endpoints

### POST /patients
**Roles:** ADMIN, CLINIC_USER

```json
{
  "clinicId": "uuid",
  "firstName": "Jane",
  "lastName": "Doe",
  "dateOfBirth": "1975-06-15",
  "gender": "Female",
  "phone": "(512) 555-0300",
  "email": "jane@example.com",
  "mrn": "MRN-001234"
}
```

### GET /patients
**Roles:** ADMIN, CLINIC_USER (auto-scoped to clinic)  
Query: `page`, `limit`, `search`

### GET /patients/:id
Returns patient with orders, insurance records, upcoming appointments.

### PUT /patients/:id
**Roles:** ADMIN, CLINIC_USER

---

## Insurance Endpoints

### POST /insurance
Create insurance record for patient.

### GET /insurance/patient/:patientId
Get all insurance records for a patient.

### GET /insurance/:id
Get single record.

### PATCH /insurance/:id/verify
**Roles:** ADMIN, CLINIC_USER

```json
{
  "status": "APPROVED",
  "coverageNotes": "Equipment covered at 80% after deductible",
  "deductible": 1500,
  "deductibleMet": 750,
  "copay": 30,
  "coinsurance": 20
}
```

When status → APPROVED or DENIED, the linked order's status is automatically updated.

---

## Documents Endpoints

### POST /documents/upload
Content-Type: `multipart/form-data`

Form fields:
- `file` (required) — file binary
- `documentType` (required) — PRESCRIPTION | INSURANCE_CARD | PRIOR_AUTH | DELIVERY_CONFIRMATION | INVOICE | LAB_RESULT | CLINICAL_NOTE | OTHER
- `title` — optional display name
- `patientId` — optional patient association
- `orderId` — optional order association
- `tags` — comma-separated tags

### GET /documents
Query: `patientId`, `orderId`, `documentType`, `page`, `limit`

### GET /documents/:id/download
Returns a 1-hour pre-signed S3 URL. Access is logged.

**Response:**
```json
{ "url": "https://bucket.s3.amazonaws.com/...", "expiresIn": 3600 }
```

### DELETE /documents/:id
Only allowed for the uploader.

---

## Messages Endpoints

### POST /messages
```json
{
  "recipientIds": ["uuid1", "uuid2"],
  "content": "Hello, your equipment has shipped.",
  "threadId": "optional-uuid-to-continue-thread",
  "orderId": "optional-uuid"
}
```

### GET /messages/inbox
Returns thread list with last message and unread count.

### GET /messages/thread/:threadId
Returns all messages in a thread. Marks received messages as READ.

---

## Analytics Endpoints

### GET /analytics/dashboard
Returns role-scoped KPIs:
- **Admin:** totalOrders, activeOrders, totalClinics, totalVendors, totalPatients, totalRevenue, ordersByStatus, ordersPerDay, topVendors
- **Clinic:** totalOrders, activeOrders, completedOrders, pendingInsurance, recentOrders
- **Vendor:** pendingOrders, processingOrders, deliveredOrders, recentOrders
- **Patient:** totalOrders, activeOrders, deliveredOrders, order list

### GET /analytics/trends
Query: `days` (default 30), `clinicId`, `vendorId`

Returns daily order counts with delivered/cancelled breakdown.

---

## Notifications Endpoints

### GET /notifications
Query: `page`, `limit`, `unread` (boolean)

**Response includes:** `meta.unreadCount` — total unread badge count.

### PATCH /notifications/:id/read
Mark single notification as read.

### PATCH /notifications/read-all
Mark all as read.

---

## Audit Endpoints

### GET /audit
**Roles:** ADMIN only  
Query: `userId`, `action`, `resourceType`, `resourceId`, `severity`, `startDate`, `endDate`, `page`, `limit`

---

## Invoices Endpoints

### POST /invoices
**Roles:** ADMIN, VENDOR_USER

```json
{
  "orderId": "uuid",
  "lineItems": [
    { "description": "Standard Manual Wheelchair", "hcpcsCode": "K0001", "quantity": 1, "unitPrice": 450.00 }
  ],
  "taxRate": 0,
  "insurancePaid": 360.00,
  "patientPaid": 0,
  "notes": "Balance due by patient",
  "dueDate": "2024-11-15"
}
```

### GET /invoices
Query: `vendorId`, `status`, `page`, `limit`

### GET /invoices/:id
Full invoice with order and patient details.

### PATCH /invoices/:id/status
**Roles:** ADMIN, VENDOR_USER  
Body: `{ "status": "SENT" | "PAID" | "CANCELLED" | "DISPUTED" }`

---

## Error Codes

| HTTP | Scenario |
|------|----------|
| 400 | Validation failure, invalid state transition |
| 401 | Missing/expired/invalid access token |
| 403 | Insufficient role, account suspended/pending |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, existing invoice) |
| 429 | Rate limit exceeded |
| 500 | Internal server error (logged) |
