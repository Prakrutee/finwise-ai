# FinWise AI — Production Backend

**AI-powered financial copilot for students** · Node.js + TypeScript + Express + Prisma + PostgreSQL

---

## Architecture

```
Frontend (React/Vite) → Axios (Bearer JWT) → Express API → Services → Prisma → PostgreSQL
                                            ↗ Zod Validation
                                            ↗ JWT Middleware (authenticate)
                                            ↗ Rate Limiter
                                            ↗ Helmet Security Headers
```

### Separation of Concerns
```
Routes (HTTP interface) → Controllers (request/response) → Services (business logic)
                                                         → Prisma (data access)
                                                         → Database
```

---

## Project Structure

```
backend/
├── src/
│   ├── app.ts                    # Express app factory (security, CORS, routes)
│   ├── server.ts                 # Entry point (DB connect, graceful shutdown)
│   ├── config/
│   │   ├── env.ts                # Validated env variables (Zod, fail-fast)
│   │   ├── prisma.ts             # Prisma client singleton
│   │   └── logger.ts             # Pino structured logger
│   ├── errors/
│   │   └── AppError.ts           # Centralized error class + factory helpers
│   ├── middleware/
│   │   ├── auth.ts               # JWT authentication + requireRole()
│   │   ├── errorHandler.ts       # Global error handler (production-safe)
│   │   ├── requestLogger.ts      # Per-request structured logging
│   │   └── validate.ts           # Zod schema validation middleware
│   ├── modules/
│   │   └── auth/
│   │       ├── auth.service.ts   # Auth business logic (argon2id, tokens)
│   │       ├── auth.controller.ts # Auth HTTP handlers
│   │       ├── auth.router.ts    # Auth routes + per-endpoint rate limiting
│   │       └── auth.schemas.ts   # Auth Zod schemas
│   ├── routes/
│   │   ├── transactions.routes.ts
│   │   ├── budgets.routes.ts
│   │   ├── loans.routes.ts
│   │   ├── goals.routes.ts
│   │   ├── income.routes.ts
│   │   ├── analytics.routes.ts
│   │   ├── dashboard.routes.ts
│   │   ├── financialHealth.routes.ts
│   │   ├── scholarships.routes.ts
│   │   ├── affordability.routes.ts
│   │   ├── ai.routes.ts
│   │   └── reports.routes.ts
│   ├── utils/
│   │   ├── jwt.ts                # Token signing, generation, hashing
│   │   ├── finance.ts            # EMI calculation (authoritative server-side)
│   │   ├── email.ts              # Nodemailer email service
│   │   └── audit.ts              # Security audit logging
│   └── __tests__/
│       ├── helpers.ts            # Test utilities
│       ├── auth.integration.test.ts
│       ├── security.test.ts      # IDOR, injection, bypass tests
│       └── finance.unit.test.ts
├── prisma/
│   ├── schema.prisma             # Database schema (all models + enums)
│   └── seed.ts                   # Dev seed data (scholarships + test user)
├── .env.example                  # Template — never commit .env
├── Dockerfile                    # Multi-stage production image
├── jest.config.ts
├── package.json
└── tsconfig.json
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in real values.

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `development` / `test` / `production` |
| `PORT` | No | Server port (default: 8000) |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string |
| `ALLOWED_ORIGINS` | Yes | Comma-separated frontend origins for CORS |
| `JWT_ACCESS_SECRET` | **Yes** | Min 32 chars random secret for access tokens |
| `JWT_ACCESS_EXPIRES_IN` | No | Access token TTL (default: `15m`) |
| `JWT_REFRESH_SECRET` | **Yes** | Min 32 chars random secret for refresh tokens |
| `JWT_REFRESH_EXPIRES_DAYS` | No | Refresh token cookie lifetime in days (default: 7) |
| `PASSWORD_RESET_EXPIRES_MINUTES` | No | Reset link validity (default: 60) |
| `EMAIL_HOST` | No | SMTP host (dev: console log if empty) |
| `EMAIL_USER` | No | SMTP username |
| `EMAIL_PASS` | No | SMTP password |
| `EMAIL_FROM` | No | From address |
| `APP_URL` | Yes | Public URL of frontend (used in reset emails) |
| `OPENAI_API_KEY` | No | If set, uses GPT-4o-mini; otherwise rule-based AI |
| `RATE_LIMIT_AUTH_MAX` | No | Max auth attempts per window (default: 10) |
| `RATE_LIMIT_AUTH_WINDOW_MS` | No | Auth rate limit window in ms (default: 900000) |
| `LOG_LEVEL` | No | Pino log level (default: `info`) |

---

## Getting Started (Local Development)

### Prerequisites
- Node.js ≥ 20
- PostgreSQL 14+

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Set up environment
```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection string and secrets
```

### 3. Run database migrations
```bash
npm run db:migrate
```

### 4. Seed development data
```bash
npm run db:seed
# Creates: dev@finwise.test / Dev@12345 + scholarships + sample financial data
```

### 5. Start backend
```bash
npm run dev
# API running at http://localhost:8000
```

### 6. Start frontend (separate terminal)
```bash
cd ..   # back to project root
npm run dev
# Frontend at http://localhost:5173
```

---

## Docker (Full Stack)

```bash
# Start PostgreSQL + Backend
docker compose up

# Migrations + seed (first time)
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npm run db:seed
```

---

## Running Tests

```bash
cd backend

# All tests
npm test

# Unit tests only
npm run test:unit

# Integration tests (requires running PostgreSQL)
DATABASE_URL="postgresql://..." npm run test:integration

# Security tests
DATABASE_URL="postgresql://..." npm run test:security
```

---

## Database Commands

| Command | Description |
|---|---|
| `npm run db:migrate` | Apply pending migrations (dev) |
| `npm run db:migrate:prod` | Apply migrations (production) |
| `npm run db:seed` | Seed development data |
| `npm run db:reset` | Drop + recreate + migrate + seed (dev only) |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:studio` | Open Prisma Studio UI |

---

## Production Build

```bash
cd backend
npm run build          # Compiles TypeScript to dist/
NODE_ENV=production node dist/server.js
```

**Production checklist:**
- Set `NODE_ENV=production`
- Use long, random `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- Set `ALLOWED_ORIGINS` to exact frontend domain
- Set `EMAIL_*` variables for real email
- Run `npm run db:migrate:prod` before starting
- Never run `db:seed` or `db:reset` in production

---

## API Reference

Base URL: `http://localhost:8000`

### Authentication (`/api/v1/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | None | Register new user |
| POST | `/login` | None | Login (returns access token + sets HttpOnly refresh cookie) |
| POST | `/logout` | Bearer | Logout (revokes refresh token) |
| POST | `/logout-all` | Bearer | Revoke all sessions |
| POST | `/refresh` | Cookie | Rotate refresh token, get new access token |
| GET | `/me` | Bearer | Get current user |
| PATCH | `/me` | Bearer | Update profile name |
| POST | `/forgot-password` | None | Request password reset email |
| POST | `/reset-password` | None | Reset password with token |

### Transactions (`/api/v1/transactions`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Bearer | List transactions (search, filter, paginate) |
| POST | `/` | Bearer | Create transaction |
| DELETE | `/:id` | Bearer | Delete transaction (ownership-checked) |

### Budgets (`/api/v1/budgets`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/?month=YYYY-MM` | Bearer | List budgets with live spent amounts |
| POST | `/` | Bearer | Create budget |
| PATCH | `/:id` | Bearer | Update budget amount |

### Loans (`/api/v1/loans`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Bearer | List loans (with backend-calculated EMI) |
| GET | `/:id` | Bearer | Get loan by ID |
| GET | `/:id/usage` | Bearer | Loan usage breakdown by transaction category |
| POST | `/` | Bearer | Create loan |
| PATCH | `/:id` | Bearer | Update loan |

### Goals (`/api/v1/goals`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Bearer | List savings goals |
| POST | `/` | Bearer | Create goal |
| PATCH | `/:id` | Bearer | Update goal |
| DELETE | `/:id` | Bearer | Delete goal |

### Income (`/api/v1/income`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/sources?month=YYYY-MM` | Bearer | List income sources |
| POST | `/sources` | Bearer | Add income source |
| DELETE | `/sources/:id` | Bearer | Remove income source |
| GET | `/summary?month=YYYY-MM` | Bearer | Monthly income summary |

### Dashboard (`/api/v1/dashboard`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/summary` | Bearer | Dashboard KPIs (income, expenses, savings, health score) |

### Analytics (`/api/v1/analytics`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/summary` | Bearer | Month-over-month income/expense comparison |
| GET | `/category-breakdown?month=YYYY-MM` | Bearer | Expense breakdown by category |
| GET | `/monthly-trend?months=6` | Bearer | Monthly income/expense/savings trend |
| GET | `/insights` | Bearer | AI-generated spending insights |

### Financial Health (`/api/v1/financial-health`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Bearer | Financial health score + 6 weighted metrics |

### Scholarships (`/api/v1/scholarships`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Bearer | List scholarships with user's application status |
| PATCH | `/:id/application` | Bearer | Update application status |
| POST | `/check-eligibility` | Bearer | Rule-based eligibility check |

### Affordability (`/api/v1/affordability`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/check` | Bearer | Check if purchase is affordable (backend calculation) |
| GET | `/history` | Bearer | Past affordability checks |
| GET | `/history/:id` | Bearer | Single check (ownership-verified) |

### AI Chat (`/api/v1/ai`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/chat` | Bearer | Chat message (OpenAI or rule-based fallback) |
| GET | `/conversations` | Bearer | List user's conversations |
| DELETE | `/conversations/:id` | Bearer | Delete conversation |

### Reports (`/api/v1/reports`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/monthly?month=YYYY-MM` | Bearer | Monthly financial report |

---

## Response Format

All responses follow a consistent shape:

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human-readable message" } }
```

---

## Authentication Flow

```
1. POST /register or /login
   → Backend verifies credentials (argon2id, constant-time)
   → Issues short-lived JWT access token (15 min)
   → Issues opaque refresh token (stored hashed in DB)
   → Sets refresh token as HttpOnly Secure cookie
   → Returns access token in JSON body (stored in sessionStorage by frontend)

2. Every API request
   → Frontend sends: Authorization: Bearer <accessToken>
   → Middleware verifies signature + expiry + type claim
   → Sets req.user = { userId, role } from JWT payload (never from request body)

3. Access token expires
   → Frontend calls POST /auth/refresh with cookie
   → Backend rotates refresh token (old revoked, new issued)
   → Returns new access token

4. Logout
   → POST /auth/logout → revokes current refresh token in DB
   → Clears HttpOnly cookie
   → Frontend clears sessionStorage
```

---

## Security Controls

| Control | Implementation |
|---|---|
| Password hashing | Argon2id (memoryCost=65536, timeCost=3, parallelism=1) |
| Enumeration prevention | Same error/timing for invalid email vs invalid password |
| Access tokens | JWT RS256, 15-minute TTL, type claim verified |
| Refresh tokens | Opaque, SHA-256 hashed in DB, rotated on use, revocable |
| IDOR prevention | All queries filter by `userId = req.user.userId` |
| CORS | Explicit allowlist from `ALLOWED_ORIGINS` env var |
| Security headers | Helmet: CSP, HSTS (prod), X-Content-Type, Referrer-Policy |
| Rate limiting | Auth endpoints: 10 req/15min; API: 200 req/min |
| Input validation | Zod schemas on every endpoint (body, query, params) |
| SQL injection | Prisma parameterized queries only |
| XSS | CSP headers; no HTML rendering of user content |
| Payload limits | 100KB body limit enforced by Express |
| Error safety | Stack traces/SQL never exposed in production responses |
| Audit logging | Login, logout, password reset, profile changes, deletions |
| Secrets | Environment variables only; Zod validation at startup |

---

## Backup / Recovery

- PostgreSQL: use `pg_dump` for regular snapshots
- Prisma migrations: committed to version control — re-apply with `npx prisma migrate deploy`
- Refresh tokens: if DB is restored from backup, all active sessions since backup point become invalid (users must re-login — safe)
- Password reset tokens: stored hashed; if DB restored, any in-flight reset tokens from after backup are lost

---

## Known Limitations / Remaining Risks

1. **sessionStorage XSS risk**: The frontend stores JWT access tokens in `sessionStorage`. This is a frontend design decision that was not changed per the requirement. The 15-minute TTL mitigates this — an XSS attack has at most 15 minutes of access. CSP headers further reduce the XSS attack surface.

2. **AI chat without OpenAI**: The rule-based fallback provides useful responses but is not a true AI. Set `OPENAI_API_KEY` for production-quality AI responses.

3. **Email delivery**: Password reset emails require a configured SMTP server. Without it, reset links are only logged to the console in development.

4. **File uploads**: Not applicable to this application — no file upload endpoints exist.

5. **2FA/MFA**: Not implemented. Recommended for production if sensitive financial data warrants it.

6. **Notification system**: The Notifications page exists in the frontend but the backend does not yet persist or send real push/email notifications. This is listed as a future enhancement.
