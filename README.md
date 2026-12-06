# Seal & Sign — Full-Stack Web Portal (Greater Edmonton, Alberta)

Production-ready full-stack web portal built for **Seal & Sign** (Oath Commissioning, Document Printing, and Workplace HSE Consulting in Greater Edmonton, Alberta) following `Web_Portal_PRD_v1.pdf`.

## What Is Included

- **Common SEO Homepage (`/`)**: Warm parchment, deep espresso, and brass-gold editorial design with compact `logo.jpg` navbar, headline, **two prominent clickable high-resolution service panels** leading straight to `/document-services` and `/hse-consulting`, trust strip, Greater Edmonton mobile coverage selector, and Guidance & Boundaries FAQ accordion.
- **Dedicated Document Services Landing Page (`/document-services`)**: Desktop 2-column split — scrollable left content (Oath Commissioning, Printing, Printing + Commissioning, all 8 document categories, What to Bring checklist, Alberta Commissioner vs. Notary legal explainer, transparent pricing) paired with a **right-side Enquiry Form that scrolls with the page**.
- **Dedicated HSE Consulting Landing Page (`/hse-consulting`)**: Desktop 2-column split — scrollable left content (8 employer HSE disciplines, COR vs. SECOR comparison table + mandatory Alberta audit independence notice, dynamic Consultant Profile from PostgreSQL) paired with a **sticky/static right-side Enquiry Form**.
- **Protected Staff Admin Dashboard (`/admin` & `/admin/login`)**: HTTP-only cookie auth, cursor-paginated Enquiries list, status filters, strict workflow transitions (`received -> contacted -> confirmed | closed`), Edmonton time confirmation form, optimistic concurrency (`version` 409 handling), plus Owner editors for Website Content, Consultant Profile, and Services/Starting Prices.
- **Node.js + Express + Neon PostgreSQL Backend (`/api/v1/*`)**: Full PRD API contract, transactional `Idempotency-Key` replay/conflict detection, Zod validation (422 field errors), single-use form tokens, database-backed rate limiting (429 + `Retry-After`), and all 7 SQL tables.
- **Zero-Setup Visual Preview (`preview/index.html`)**: Open directly in Chrome or Edge to inspect the Homepage, Document Services sticky-form layout, and HSE Consulting sticky-form layout immediately.

---

## 1. Connect Your Neon Database

Your Neon project is pre-configured in `scripts/setup-neon.ps1` and `scripts/setup-neon.sh`:
- **Project ID:** `mute-dawn-03480800`
- **Organization ID:** `org-fragrant-moon-33905632`

### Windows (PowerShell)
```powershell
npx neonctl auth
.\scripts\setup-neon.ps1
```

### macOS / Linux
```bash
npx neonctl auth
bash scripts/setup-neon.sh
```

Or fetch manually and paste into `backend/.env` (copied from `backend/.env.example`):
```bash
# Pooled string -> DATABASE_URL
npx neonctl connection-string --project-id mute-dawn-03480800 --org-id org-fragrant-moon-33905632 --pooled

# Direct string -> DIRECT_URL (for migrations)
npx neonctl connection-string --project-id mute-dawn-03480800 --org-id org-fragrant-moon-33905632
```

---

## 2. Run Backend & Initialize Neon Schema

```bash
cd backend
pnpm install --frozen-lockfile
pnpm build
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Set `OWNER_EMAIL` and a unique `OWNER_PASSWORD` of at least 12 characters before seeding. Seeding synchronizes a matching existing owner to the configured password when it changes and expires that owner’s sessions; the configured value is authoritative on each deployment. Public enquiries use expiring, single-use server-issued form tokens and database-backed rate limiting; no third-party challenge keys are required.

Verify backend health: `http://localhost:4000/health`

---

## 3. Run Frontend (Next.js)

In a second terminal:
```bash
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

Open:
- Homepage: `http://localhost:3000`
- Document Services: `http://localhost:3000/document-services`
- HSE Consulting: `http://localhost:3000/hse-consulting`
- Admin Portal: `http://localhost:3000/admin/login`

---

## 4. Production Deployment (Vercel + Render + Neon)

1. **Neon (`mute-dawn-03480800`)**: Create a separate preview branch for staging tests so live client enquiries remain clean.
2. **Backend API on Render**:
   - Connect your Git repo and deploy using `render.yaml` (root directory: `backend`).
   - Configure `DATABASE_URL`, `DIRECT_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD`, and `FRONTEND_ORIGIN`. Use the actual public frontend origin. The manifest builds from the pnpm lockfile, initializes the schema and checks database readiness before serving. The private Render database hostname uses Render’s private network. External database connections require verified TLS. Legacy staff sessions expire at this release.
3. **Frontend on Vercel**:
   - Import the repo with Root Directory set to `frontend`.
   - Add env vars: `API_ORIGIN` (your Render HTTPS origin, also accepted as `NEXT_PUBLIC_API_URL`), `NEXT_PUBLIC_SITE_URL` (your live `.ca` domain).
   - Connect the client's `.ca` domain and submit `https://<domain>/sitemap.xml` in Google Search Console.
