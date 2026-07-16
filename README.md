# Arua Smart Waste & Drainage Reporting System

A production-oriented geospatial civic platform for Arua City, Uganda. It connects residents, Arua Central and Ayivu Division operations, field teams, waste collectors, recyclers, and city leadership around one transparent sanitation workflow.

## Implemented system

- High-fidelity, responsive citizen operations dashboard
- GPS-aware issue reporting for waste, drainage, flooding, and hazardous waste
- Unique `ARU-YYYY-XXXXXX` tracking codes and public report lookup
- Automatic incident priority score, urgency band, and SLA deadline
- Arua Central and Ayivu geography with initial ward configuration
- MongoDB models and geospatial `2dsphere` indexes
- Cloudinary signed-upload endpoint and media-ready report schema
- Secure super-admin bootstrap, password hashing, JWT sessions, and HTTP-only cookies
- Recycling marketplace data model and marketplace user experience
- Community points, levels, badges, cleanliness scores, hotspots, and field-team concepts
- Health endpoint for deployment readiness checks
- Citizen registration, secure sign-in, profile session, and logout
- Public tracking page with lifecycle and responsible council details
- Division and city command centre with protected operational APIs
- Enforced report transitions, dispatch, team availability, SLA scope, notifications, rewards, and immutable audit events
- Fleet assets, telemetry updates, maintenance status, and live location support
- Marketplace listing lifecycle, buyer pickup workflow, collection codes, and recycling rewards
- City analytics for trends, incident types, ward workload, and resolution time
- Super-admin user search, role changes, division scope, and account activation
- Request throttling on authentication, reporting, and evidence-upload endpoints

The interface currently uses representative operational data so it is useful before credentials are supplied. Report creation becomes persistent as soon as MongoDB is configured. The map component is intentionally adapter-ready; the production Google Maps layer can be connected after its API key and billing restrictions are supplied.

## Local setup

### Current storage modes

- With `MONGODB_URI`: all reports, accounts, dispatch, marketplace, audit, and analytics data use MongoDB.
- Without `MONGODB_URI`: anonymous reports and tracking use `data/runtime/reports.json`, while the environment-defined super administrator can sign in and manage that local queue. This makes local development operational immediately but is not a substitute for a managed production database.
- Hosted production deployments require a real `MONGODB_URI`. Serverless application directories such as `/var/task` are read-only and the local JSON fallback is intentionally disabled in production.
- Without Cloudinary: reports remain usable without photographs. Photo evidence activates automatically after the three Cloudinary values are supplied.
- Google Maps JavaScript displays the location picker when its browser API is enabled. Reverse address lookup additionally requires the Geocoding API on the server key; coordinates remain usable if it is unavailable.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and provide the requested values. A placeholder `.env.local` already exists in this workspace for local development.

3. At minimum, configure:

   ```env
   MONGODB_URI=
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
   JWT_SECRET=
   SUPER_ADMIN_EMAIL=
   SUPER_ADMIN_PASSWORD=
   ```

   Use a random JWT secret of at least 32 characters and a unique super-admin password of at least 12 characters. Never commit `.env.local`.

4. Create or update the super administrator:

   ```bash
   npm run seed:super-admin
   ```

   The seed is idempotent: rerunning it updates the account instead of creating duplicates.

5. For a development or staging demonstration, set `DEMO_SEED_PASSWORD` to at least 12 characters and run:

   ```bash
   npm run seed:demo
   ```

   This creates idempotent demo accounts, reports, teams, vehicles, notifications, and a marketplace listing. The script refuses to run in production unless `ALLOW_DEMO_SEED=true` is deliberately set.

6. Start development:

   ```bash
   npm run dev
   ```

7. Open the application:

   - Public landing page: `http://localhost:3000`
   - Anonymous reporting: `http://localhost:3000/report`
   - Citizen portal: `http://localhost:3000/portal`
   - Register: `http://localhost:3000/auth/register`
   - Sign in: `http://localhost:3000/auth/sign-in`
   - Public tracking: `http://localhost:3000/track`
   - City operations: `http://localhost:3000/operations`
   - Readiness: `http://localhost:3000/api/health`

## Useful commands

```bash
npm run lint
npm run typecheck
npm run build
npm run verify
npm run seed:super-admin
npm run seed:demo
```

## Environment ownership

- MongoDB Atlas: create a dedicated database user with access only to the Arua application database; allow only deployment IPs in production.
- Cloudinary: use separate development and production products/folders. Keep `API_SECRET` server-only.
- Google Maps: restrict the browser key by allowed domain and enabled APIs; restrict the server key by server IP. Do not use one unrestricted key for both.
- Super admin: environment values are for first bootstrap or controlled credential rotation, not normal login storage.

## Project structure

```text
scripts/                 controlled operational scripts
src/app/                 pages and Next.js route handlers
  api/auth/              session endpoints
  api/health/            deployment readiness
  api/reports/           public report intake and tracking
  api/uploads/           Cloudinary signing
src/components/          application UI and interactive flows
src/domain/              Arua geography and domain constants
src/lib/                 infrastructure, auth, env, DB, Cloudinary
src/models/              MongoDB domain models
src/schemas/             untrusted-input validation
src/services/            business rules such as priority and SLA
docs/                    architecture and delivery roadmap
```

## Delivery note

The complete MVP workflows are implemented. Before a public municipal launch, complete infrastructure-dependent acceptance work: real Google Maps rendering and ward polygons, production SMS/OTP provider, live fleet telematics provider, Lugbara translation review, automated browser/API test deployment, accessibility audit, penetration testing, data-protection assessment, monitoring, backups, disaster recovery, staff training, and formal City Council approval of SLA and cleanliness-score rules.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SYSTEM-MANUAL.md](docs/SYSTEM-MANUAL.md).
