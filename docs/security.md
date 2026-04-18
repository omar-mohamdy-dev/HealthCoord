# HealthCoord — Security & HIPAA-Aligned Safeguards

## ⚠️ Important Disclaimer

This platform implements **HIPAA-aligned technical safeguards**. It does **not** constitute full legal HIPAA compliance. Legal HIPAA compliance requires additional administrative, physical, and organizational measures described at the end of this document.

---

## Table of Contents

1. [Authentication & Session Security](#1-authentication--session-security)
2. [Authorization & RBAC](#2-authorization--rbac)
3. [Data Encryption](#3-data-encryption)
4. [Audit Logging](#4-audit-logging)
5. [Network Security](#5-network-security)
6. [Rate Limiting & Brute Force Protection](#6-rate-limiting--brute-force-protection)
7. [Secure File Handling](#7-secure-file-handling)
8. [Input Validation & Injection Prevention](#8-input-validation--injection-prevention)
9. [HIPAA Technical Safeguard Checklist](#9-hipaa-technical-safeguard-checklist)
10. [Missing Steps for Full Legal HIPAA Compliance](#10-missing-steps-for-full-legal-hipaa-compliance)

---

## 1. Authentication & Session Security

### JWT Token Strategy
- **Access tokens:** 15-minute expiry (configurable via `JWT_EXPIRES_IN`)
- **Refresh tokens:** 7-day expiry with rotation on every refresh
- **Refresh token storage:** Only the argon2 hash is stored in the database — the plaintext token is never persisted
- **Token revocation:** Logout nullifies `refresh_token_hash`, invalidating all sessions

### Password Security
- **Algorithm:** argon2id (winner of Password Hashing Competition)
- **Minimum requirements:** 8 chars, uppercase, lowercase, number, special character
- **No plaintext:** Passwords never logged or stored in plaintext

### Account Lockout
```
Failed attempt 1-4: Increment counter
Failed attempt 5:   Lock account for 15 minutes
Successful login:   Reset counter, clear lockout timestamp
```

### Session Timeout
The frontend Zustand store's access token is short-lived (15 minutes). The axios interceptor automatically attempts a silent refresh using the refresh token. If the refresh fails (revoked or expired), the user is logged out.

---

## 2. Authorization & RBAC

### Role Definitions

| Role | Permissions |
|------|------------|
| `ADMIN` | Full system access, user management, audit logs |
| `CLINIC_USER` | Own clinic's data only; create/manage orders, patients |
| `VENDOR_USER` | Own vendor's assigned orders only |
| `PATIENT` | Own orders and profile only |

### Enforcement Layers

**1. Route Level** — `@Roles()` decorator + `RolesGuard`:
```typescript
@Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
@Post('patients')
createPatient(...) {}
```

**2. Service Level** — Data scoping based on user's org membership:
```typescript
// Clinic users automatically scoped to their clinic
if (user.role === UserRole.CLINIC_USER) {
  const clinicUser = await this.prisma.clinicUser.findUnique({ where: { userId: user.id } });
  where.clinicId = clinicUser.clinicId;
}
```

**3. Resource Level** — Object-level access check before returning data:
```typescript
if (user.role === UserRole.PATIENT && order.patient.userId !== user.id) {
  throw new ForbiddenException('Access denied to this order');
}
```

---

## 3. Data Encryption

### In Transit
- All communication over HTTPS/TLS 1.2+
- HTTP Strict Transport Security (HSTS) header enforced
- Certificate management via AWS ACM or Vercel

### At Rest (Documents)
- S3 Server-Side Encryption: AES-256 (`ServerSideEncryption: 'AES256'`)
- `isEncrypted: true` flag recorded in database for every uploaded document
- S3 bucket policy denies unencrypted PUT requests

### Sensitive Fields (Application-Layer Encryption Hook)
The `ENCRYPTION_KEY` environment variable (32-byte AES-256-GCM key) is available for field-level encryption of PHI columns:
- `Patient.dateOfBirth`
- `Patient.mrn`
- `InsuranceRecord.primaryPolicyNumber`
- `Message.content`

This should be implemented using Node.js `crypto.createCipheriv('aes-256-gcm', ...)` before production deployment with real PHI.

### Password Hashing
All passwords hashed with **argon2id** — resistant to side-channel attacks and memory-hard against GPU brute force.

---

## 4. Audit Logging

All critical actions are logged to the `audit_logs` table with:

| Field | Description |
|-------|-------------|
| `userId` | Who performed the action |
| `action` | What was done (e.g., `ORDER_CREATED`, `USER_LOGIN`) |
| `resourceType` | Entity type (Order, Patient, User, etc.) |
| `resourceId` | Entity UUID |
| `ipAddress` | Request IP address |
| `userAgent` | Browser/client identifier |
| `oldValues` | JSONB snapshot before change |
| `newValues` | JSONB snapshot after change |
| `severity` | INFO, WARN, ERROR, CRITICAL |
| `createdAt` | Immutable timestamp |

### Audited Events

```
Authentication:     USER_LOGIN, LOGIN_FAILED, USER_LOGOUT, PASSWORD_CHANGED
Registration:       USER_REGISTERED
Orders:             ORDER_CREATED, ORDER_UPDATED, ORDER_STATUS_CHANGED, ORDER_VENDOR_ASSIGNED
Patients:           PATIENT_CREATED, PATIENT_UPDATED
Insurance:          INSURANCE_RECORD_CREATED, INSURANCE_VERIFIED
Documents:          DOCUMENT_UPLOADED, DOCUMENT_DOWNLOADED, DOCUMENT_DELETED
Admin:              USER_STATUS_ACTIVE/SUSPENDED/DEACTIVATED, CLINIC_CREATED, VENDOR_CREATED
Invoices:           INVOICE_CREATED, INVOICE_STATUS_UPDATED
System:             DATABASE_SEEDED
```

### Audit Log Integrity
The `AuditService.log()` method wraps all writes in try/catch — audit failures **never break the main operation**. The `audit_logs` table should be granted INSERT-only permissions to the application DB user.

---

## 5. Network Security

### HTTP Security Headers (Helmet.js)
```
X-Frame-Options: DENY                           (clickjacking)
X-Content-Type-Options: nosniff                 (MIME sniffing)
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000     (HSTS)
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: (production only)
```

### CORS Configuration
```typescript
origin: [FRONTEND_URL, 'http://localhost:3000']
credentials: true
methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
```

### Cookie Security (if session cookies used)
```
HttpOnly: true     (no JS access)
Secure: true       (HTTPS only)
SameSite: Strict
```

---

## 6. Rate Limiting & Brute Force Protection

### Global Rate Limit
- **100 requests / 60 seconds** per IP (configurable via `THROTTLE_TTL` / `THROTTLE_LIMIT`)
- Applied globally via `ThrottlerGuard`

### Endpoint-Specific Limits
```typescript
// Auth endpoints have stricter limits
@Throttle({ default: { ttl: 60000, limit: 5 } })
@Post('register')

@Throttle({ default: { ttl: 60000, limit: 10 } })
@Post('login')
```

### Account Lockout
- 5 consecutive failed logins → 15-minute lockout
- `loginAttempts` and `lockedUntil` tracked per user

---

## 7. Secure File Handling

### Upload Validation
```typescript
fileFilter: (req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png',
                   'image/webp', 'application/msword', ...];
  // MIME type whitelist — not just file extension
}
limits: { fileSize: 50 * 1024 * 1024 }  // 50MB max
```

### S3 Storage Security
- Files stored with UUID-based keys (not original filenames)
- Server-side encryption AES-256 on every upload
- **No public bucket** — all downloads via pre-signed URLs (1-hour expiry)
- `s3:GetObject` permission only for the application IAM role
- Original filename stored in S3 metadata only

### Download Access Control
1. User requests download URL → `GET /documents/:id/download`
2. JwtAuthGuard verifies authentication
3. Service verifies user has access to the document
4. AuditLog records the download
5. 1-hour signed S3 URL returned (never the S3 key directly)

---

## 8. Input Validation & Injection Prevention

### DTO Validation
Every request body is validated through `class-validator` DTOs with `ValidationPipe`:
```typescript
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,              // Strip unknown properties
  forbidNonWhitelisted: true,   // Reject unknown properties
  transform: true,              // Auto-transform types
}));
```

### SQL Injection Prevention
Prisma ORM uses parameterized queries for all database operations. Raw SQL (`$queryRaw`) is used only for analytics aggregations with no user input interpolated directly.

### XSS Prevention
- `X-Content-Type-Options: nosniff` header
- React's JSX escapes all dynamic content by default
- No use of `dangerouslySetInnerHTML`

---

## 9. HIPAA Technical Safeguard Checklist

| Safeguard | Requirement | Implementation | Status |
|-----------|------------|----------------|--------|
| Access Control | Unique user identification | UUID-based user accounts + JWT | ✅ |
| Access Control | Automatic logoff | 15-min JWT expiry + session timeout | ✅ |
| Access Control | Encryption/decryption | AES-256 S3 + HTTPS | ✅ |
| Audit Controls | Hardware/software activity | Full audit log table | ✅ |
| Integrity | PHI alteration protection | Append-only status history + audit log | ✅ |
| Person Authentication | Password + MFA | Password auth (MFA hooks present) | ⚠️ |
| Transmission Security | Encryption in transit | HTTPS/TLS required in production | ✅ |
| RBAC | Access authorization | 4-role RBAC with guard enforcement | ✅ |
| Minimum Necessary | Scoped data access | Role-based data filtering in services | ✅ |
| PHI Field Encryption | Column-level encryption | Hook present, implementation pending | ⚠️ |

---

## 10. Missing Steps for Full Legal HIPAA Compliance

To achieve **full legal HIPAA compliance**, the following must be completed **in addition** to technical safeguards:

### Administrative Safeguards (45 CFR §164.308)
1. **Risk Analysis** — Formal documented assessment of PHI risks and vulnerabilities
2. **Risk Management** — Policies to reduce risks to reasonable and appropriate levels
3. **Workforce Training** — HIPAA training program for all employees with PHI access
4. **Contingency Plan** — Data backup, disaster recovery, emergency mode procedures
5. **Business Associate Agreements (BAAs)** — Executed with:
   - AWS (or your cloud provider)
   - Any email provider
   - Any analytics or monitoring services
   - Any third-party vendors with PHI access

### Physical Safeguards (45 CFR §164.310)
6. **Facility Access Controls** — Physical security for servers/offices
7. **Workstation Security** — Policies for devices accessing PHI
8. **Device and Media Controls** — Disposal/reuse procedures for media

### Organizational Requirements (45 CFR §164.314)
9. **BAA with Covered Entities** — If you're a Business Associate, written contracts required
10. **Policies and Procedures** — Written HIPAA policies covering all safeguard areas
11. **Documentation Retention** — 6-year retention of HIPAA documentation

### Breach Notification (45 CFR §164.400-414)
12. **Breach Response Plan** — Documented procedure for PHI breach notification
13. **HHS Reporting** — Notify HHS within 60 days of breaches affecting 500+ individuals
14. **Patient Notification** — Notify affected individuals within 60 days

### Recommended Next Steps
1. Engage a HIPAA compliance consultant or officer
2. Complete a formal Risk Analysis with a qualified assessor
3. Execute BAAs with AWS, email provider, and all vendors
4. Implement MFA (TOTP/SMS) for all user accounts
5. Add field-level encryption for PHI columns using the `ENCRYPTION_KEY` hook
6. Set up log retention and monitoring (CloudWatch, DataDog with HIPAA BAA)
7. Implement automatic session timeout with user warning
