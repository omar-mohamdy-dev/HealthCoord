# HealthCoord — Deployment Guide

## Table of Contents

1. [Local Development](#1-local-development)
2. [Environment Variables Reference](#2-environment-variables-reference)
3. [Docker Deployment](#3-docker-deployment)
4. [Production: Frontend (Vercel)](#4-production-frontend-vercel)
5. [Production: Backend (AWS ECS)](#5-production-backend-aws-ecs)
6. [Database: AWS RDS](#6-database-aws-rds)
7. [File Storage: AWS S3](#7-file-storage-aws-s3)
8. [CI/CD Pipeline](#8-cicd-pipeline)
9. [Health Checks & Monitoring](#9-health-checks--monitoring)
10. [Pre-Production Checklist](#10-pre-production-checklist)

---

## 1. Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL 15+ (local or Docker)
- Redis 7+ (local or Docker)
- pnpm 9+

### Step-by-Step

```bash
# 1. Clone repository
git clone https://github.com/your-org/healthcoord.git
cd healthcoord

# 2. Start PostgreSQL and Redis with Docker
docker-compose up postgres redis -d

# 3. Backend setup
cd backend
cp .env.example .env
# Edit .env — at minimum set DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET

pnpm install
pnpm prisma migrate dev --name init
pnpm prisma db seed
pnpm start:dev
# Backend running at http://localhost:3001
# Swagger docs at http://localhost:3001/api/docs

# 4. Frontend setup (new terminal)
cd ../frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:3001/api

pnpm install
pnpm dev
# Frontend running at http://localhost:3000
```

---

## 2. Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | yes | `development` / `production` |
| `PORT` | yes | API server port (default: 3001) |
| `FRONTEND_URL` | yes | Frontend origin for CORS |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `REDIS_URL` | yes | Redis connection string |
| `JWT_SECRET` | yes | ≥32 char random string |
| `JWT_EXPIRES_IN` | yes | e.g. `15m` |
| `JWT_REFRESH_SECRET` | yes | ≥32 char random string (different from above) |
| `JWT_REFRESH_EXPIRES_IN` | yes | e.g. `7d` |
| `AWS_REGION` | yes | e.g. `us-east-1` |
| `AWS_ACCESS_KEY_ID` | yes | IAM user with S3 read/write |
| `AWS_SECRET_ACCESS_KEY` | yes | IAM secret |
| `AWS_S3_BUCKET` | yes | S3 bucket name |
| `AWS_S3_ENDPOINT` | no | Custom endpoint (MinIO/LocalStack) |
| `ENCRYPTION_KEY` | yes | 32-byte hex for field encryption |
| `SMTP_HOST` | yes | SMTP server hostname |
| `SMTP_PORT` | yes | 587 (STARTTLS) or 465 (SSL) |
| `SMTP_USER` | yes | SMTP username |
| `SMTP_PASS` | yes | SMTP password |
| `EMAIL_FROM` | yes | Sender name + address |
| `THROTTLE_TTL` | yes | Rate limit window in seconds |
| `THROTTLE_LIMIT` | yes | Max requests per window |
| `LOG_LEVEL` | yes | `debug` / `info` / `warn` / `error` |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | yes | Backend API URL |
| `NEXT_PUBLIC_APP_NAME` | no | Display name |

---

## 3. Docker Deployment

### Full Stack with Docker Compose

```bash
# Copy and configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with production values

# Build and start all services
docker-compose up --build -d

# Run migrations
docker-compose exec backend pnpm prisma migrate deploy

# Seed (dev only)
docker-compose exec backend pnpm prisma db seed

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Services
| Service | Port | Description |
|---------|------|-------------|
| postgres | 5432 | PostgreSQL 15 |
| redis | 6379 | Redis 7 |
| backend | 3001 | NestJS API |
| frontend | 3000 | Next.js App |

---

## 4. Production: Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from frontend directory
cd frontend
vercel --prod

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://api.healthcoord.com/api
```

### Vercel Configuration
- Framework Preset: Next.js
- Node.js Version: 20.x
- Build Command: `pnpm build`
- Output Directory: `.next`

### Custom Domain
1. Add domain in Vercel dashboard
2. Update DNS CNAME record
3. SSL auto-provisioned by Vercel

---

## 5. Production: Backend (AWS ECS)

### Build & Push Docker Image

```bash
# Build image
cd backend
docker build -t healthcoord-backend .

# Tag and push to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

docker tag healthcoord-backend:latest \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/healthcoord-backend:latest

docker push \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/healthcoord-backend:latest
```

### ECS Task Definition (Key Settings)
```json
{
  "cpu": "512",
  "memory": "1024",
  "portMappings": [{ "containerPort": 3001 }],
  "environment": [
    { "name": "NODE_ENV", "value": "production" }
  ],
  "secrets": [
    { "name": "DATABASE_URL", "valueFrom": "arn:aws:secretsmanager:..." },
    { "name": "JWT_SECRET", "valueFrom": "arn:aws:secretsmanager:..." }
  ],
  "healthCheck": {
    "command": ["CMD-SHELL", "curl -f http://localhost:3001/api/health || exit 1"],
    "interval": 30,
    "retries": 3
  }
}
```

### Run Migrations on Deploy
Add a migration task to your CI/CD pipeline:
```bash
docker run --rm \
  -e DATABASE_URL=$DATABASE_URL \
  healthcoord-backend:latest \
  sh -c "npx prisma migrate deploy"
```

---

## 6. Database: AWS RDS

### Recommended Configuration
- **Engine:** PostgreSQL 15.x
- **Instance:** `db.t3.medium` (dev) / `db.r6g.large` (prod)
- **Multi-AZ:** Yes (production)
- **Storage:** gp3, 100GB, auto-scaling enabled
- **Backup:** Automated daily, 7-day retention
- **Encryption:** AES-256 at rest

### Security Groups
- Allow port 5432 only from ECS security group (not 0.0.0.0/0)

### Connection Pooling
For production with multiple ECS tasks, use PgBouncer or RDS Proxy:
```
DATABASE_URL=postgresql://user:pass@rds-proxy.amazonaws.com:5432/healthcoord?pgbouncer=true
```

---

## 7. File Storage: AWS S3

### Bucket Policy (Documents bucket)
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyUnencryptedUploads",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::healthcoord-documents/*",
      "Condition": {
        "StringNotEquals": {
          "s3:x-amz-server-side-encryption": "AES256"
        }
      }
    },
    {
      "Sid": "DenyPublicAccess",
      "Effect": "Deny",
      "Principal": "*",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::healthcoord-documents/*",
      "Condition": {
        "StringNotEquals": {
          "aws:PrincipalArn": "arn:aws:iam::<account>:role/healthcoord-ecs-role"
        }
      }
    }
  ]
}
```

### CORS Configuration
```json
[{
  "AllowedHeaders": ["*"],
  "AllowedMethods": ["GET", "PUT", "POST"],
  "AllowedOrigins": ["https://app.healthcoord.com"],
  "ExposeHeaders": ["ETag"]
}]
```

---

## 8. CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd backend && npm ci
      - run: cd backend && npm run build
      - name: Run migrations
        run: cd backend && npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
      - name: Push to ECR
        uses: aws-actions/amazon-ecr-login@v2
      - run: |
          docker build -t backend backend/
          docker push $ECR_REGISTRY/healthcoord-backend:$GITHUB_SHA

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Vercel
        run: vercel deploy --prod --token $VERCEL_TOKEN
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

---

## 9. Health Checks & Monitoring

### Backend Health Endpoint
Add to `app.controller.ts`:
```typescript
@Get('health')
@Public()
health() {
  return { status: 'ok', timestamp: new Date().toISOString() };
}
```

### Recommended Monitoring Stack
| Tool | Purpose |
|------|---------|
| CloudWatch Logs | API logs, error alerting |
| CloudWatch Metrics | CPU, memory, request latency |
| DataDog / New Relic | APM, distributed tracing |
| Sentry | Frontend + backend error tracking |
| PagerDuty | On-call alerting |

### Key Metrics to Monitor
- API P95 latency (alert if > 2s)
- Error rate (alert if > 1%)
- Database connection pool utilization
- S3 upload failure rate
- Failed login attempts (security alert)

---

## 10. Pre-Production Checklist

### Security
- [ ] All JWT secrets changed from defaults (≥32 chars, random)
- [ ] `ENCRYPTION_KEY` set to secure random 32-byte value
- [ ] S3 bucket set to private, no public access
- [ ] S3 bucket policy enforces SSE-AES256
- [ ] RDS not publicly accessible
- [ ] Security groups follow least privilege
- [ ] BAAs executed with AWS and all vendors
- [ ] SSL certificates valid for all domains

### Application
- [ ] `NODE_ENV=production`
- [ ] Swagger docs disabled in production (`NODE_ENV !== production`)
- [ ] Database migrations run (`prisma migrate deploy`)
- [ ] Health check endpoint responding
- [ ] CORS configured for production frontend URL only
- [ ] Rate limits configured appropriately for expected traffic

### Monitoring
- [ ] Error tracking (Sentry) configured
- [ ] Log aggregation configured (CloudWatch / DataDog)
- [ ] Alerting configured for critical errors
- [ ] Database backup verified and tested
- [ ] Disaster recovery procedure documented

### Compliance
- [ ] HIPAA Risk Analysis completed
- [ ] BAAs executed with all relevant vendors
- [ ] Employee HIPAA training completed
- [ ] Privacy Policy and Terms of Service published
- [ ] Breach notification procedure documented
