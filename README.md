# LuxStay — Multi-Vendor Hotel Booking SaaS

A production-grade, scalable multi-vendor hotel booking platform built with Next.js 14, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Redis, and Stripe.

## Architecture Overview

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── api/                # RESTful API endpoints
│   │   ├── auth/           # Login, Register, Logout
│   │   ├── hotels/         # CRUD + Approve/Suspend + Rooms/Reviews
│   │   ├── bookings/       # Create, Cancel, Confirm
│   │   ├── reviews/        # Create, Approve, Reject
│   │   ├── analytics/      # Platform + Hotel analytics
│   │   ├── admin/          # User management
│   │   └── payments/       # Stripe webhook handler
│   ├── (public)/           # Landing, Hotels listing, Hotel detail
│   ├── login/register/     # Auth pages
│   ├── dashboard/          # User dashboard (My Trips, Reviews)
│   ├── admin/              # Hotel Owner dashboard
│   └── super-admin/        # Platform Admin dashboard
├── services/               # Business logic (clean service layer)
│   ├── hotel.service.ts    # Hotel + Room CRUD
│   ├── booking.service.ts  # Booking lifecycle
│   ├── review.service.ts   # Review + O(1) rating updates
│   ├── analytics.service.ts# Dashboard metrics
│   └── user.service.ts     # Auth + User management
├── lib/                    # Infrastructure adapters
│   ├── prisma.ts           # Singleton Prisma client
│   ├── redis.ts            # Redis caching utilities
│   ├── stripe.ts           # Stripe helpers
│   ├── auth.ts             # JWT session management
│   └── utils.ts            # Shared utilities
├── components/             # Reusable UI components
│   ├── ui/                 # Button, Input, Badge, Card, Pagination, etc.
│   ├── hotels/             # HotelCard, SearchBar
│   ├── layout/             # Navbar, Sidebar
│   └── dashboard/          # Charts, DashboardShell, StatCard
├── middleware.ts            # Route protection + role-based access
└── types/                  # Shared TypeScript types
```

## Key Technical Decisions

### Scalability
- **Redis caching** with TTL tiers (60s → 1hr → 24hr) reduces DB load
- **Pagination** on all list endpoints (default 12, max 100)
- **Indexed** DB columns: email, role, city, status, ratingAvg, checkIn/checkOut
- **O(1) rating updates** — stores running sum+count, no full recalculation
- **Daily analytics snapshots** for fast dashboard queries

### Security
- **JWT** stored in httpOnly, secure, sameSite cookies
- **Role-based guards** at both middleware and service layer
- **Zod validation** on all API inputs
- **Bcrypt** (12 rounds) for password hashing
- **Stripe webhooks** with signature verification

### Commission System
- Configurable per-hotel rate (defaults to platform rate, e.g. 10%)
- Automatically computed at booking time
- Commission table tracks all payouts

### Review System
- Reviews require a completed booking (verified stays only)
- Moderated by SUPER_ADMIN before publishing
- Hotel `ratingSum` + `ratingCount` updated atomically → O(1) average

## Roles

| Role | Capabilities |
|------|-------------|
| `SUPER_ADMIN` | Full platform access, approve/suspend hotels, moderate reviews, view all analytics |
| `ADMIN` | List/manage own hotels, view hotel bookings and analytics |
| `USER` | Browse hotels, make bookings, submit reviews |

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your database, Redis, and Stripe credentials

# 3. Setup database
npx prisma db push
npx prisma db seed   # Loads demo data

# 4. Start development server
npm run dev
```

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@luxstay.com | admin123456 |
| Hotel Admin | admin@luxstay.com | admin123456 |
| User | user@luxstay.com | user123456 |

## Production Deployment

- Set `NODE_ENV=production`
- Configure `DATABASE_URL` with connection pooling (PgBouncer recommended)
- Use Redis cluster for high availability
- Set Stripe webhook endpoint: `POST /api/payments/webhook`
- Run `npx prisma migrate deploy` for production migrations

## Scalability Notes

The platform is designed to scale to **100,000+ users** and **thousands of hotels**:

1. All list queries are paginated — no unbounded queries
2. Redis caching prevents repeated DB hits for popular hotels
3. Analytics use daily pre-aggregated snapshots for O(1) dashboard loads
4. Database indexes on all frequently-queried fields
5. Service layer pattern enables easy migration to microservices
6. Stateless JWT auth enables horizontal scaling
