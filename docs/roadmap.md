# Product Roadmap: CVForge Resume SaaS Platform

## 1. Roadmap Overview & Timeline
This roadmap defines the transition of CVForge from a single-user client-side utility to a multi-tenant enterprise Resume SaaS platform over a 12-month period.

```
       Phase 1              Phase 2             Phase 3              Phase 4              Phase 5
+--------------------+ +---------------+ +--------------------+ +--------------------+ +-------------------+
|  Refine Foundation | | Auth & Storage| | Stripe Billing &   | | AI Co-Writer & ATS | | Recruiter Portal  |
|  Horizon Cropper & | | Clerk Auth &  | | Pricing Tiers,     | | Optimization,      | | Multi-user Spaces |
|  Import wizard     | | Postgres DB   | | Premium Templates  | | Keyword Auditing   | | White-labeling    |
+--------------------+ +---------------+ +--------------------+ +--------------------+ +-------------------+
       Month 1-2           Month 3-4          Month 5-6            Month 7-9            Month 10-12
```

---

## 2. Product Phases

### Phase 1: Refining the Foundation (Months 1–2)
* **Goal**: Maximize user retention by resolving key layout/viewport issues and completing client-side features.
* **Key Features**:
  * Finalize Horizon template profile photo cropping module (1:1 ratio canvas, drag-and-drop support, JPG/PNG 5MB limits).
  * Resolve responsive viewport heights in the Import Wizard (Step 3: Extraction Report sticky footer and scrollable content layouts).
  * Improve client-side `DocumentStructureAnalyzer.ts` parser calculations.
* **Release Gate**: 100% build compilation and zero linting failures.

### Phase 2: Multi-Tenant Architecture & Persistence (Months 3–4)
* **Goal**: Support user registration and enable saving resumes in the cloud.
* **Key Features**:
  * Integrate Clerk Auth for user signup, login, session validation, and tenant workspace segregation.
  * Initialize PostgreSQL database with Prisma schema models (Tenant, Workspace, User, WorkspaceMember, CV).
  * Create Next.js serverless API routes to handle CRUD operations for resumes.
  * Set up S3/R2 storage buckets for profile photos.

### Phase 3: Stripe Billing & Subscription Plans (Months 5–6)
* **Goal**: Establish revenue generation channels through subscriptions.
* **Key Features**:
  * Implement Stripe Billing dashboard integrations and secure webhooks to handle subscription status transitions.
  * Define three subscription tiers:
    * **Freemium**: 1 Resume active, basic templates (Executive), standard export formats.
    * **Professional**: Unlimited Resumes, premium templates (Horizon, Prestige), profile photos, advanced AI features.
    * **Enterprise (Agency)**: Shared workspaces, custom branding, unlimited users, volume PDF exports.
  * Build UI access-restriction overlays for locked premium features (e.g. template selectors, photo components).

### Phase 4: AI Resume Co-Writer & ATS Keyword Auditing (Months 7–9)
* **Goal**: Add deep value to the resume building experience using advanced generative models.
* **Key Features**:
  * Connect the Gemini 1.5 Flash API to provide inline text suggestions, vocabulary upgrades, and formatting corrections.
  * Build the "ATS Auditor" feature: Analyzes candidate resume text against a pasted job description, outputting keyword gaps and parsing readability scores.
  * Build a smart importer parser that uses AI to clean up messy DOCX imports.

### Phase 5: Team Collaborations & Agency Workspaces (Months 10–12)
* **Goal**: Capture the B2B university, bootcamp, and staffing agency markets.
* **Key Features**:
  * Shared organizational workspaces with role-based access control (RBAC: Owner, Admin, Collaborator, Candidate).
  * Enable collaborative candidate pipelines (recruiter comments, sharing candidate resumes via secure review links).
  * White-labeled resume portals allowing companies to output candidates in customized company formats.

---

## 3. Milestones & Release Gates

| Milestone | Target Date | Criteria for Success | Release Gate Checks |
| :--- | :--- | :--- | :--- |
| **M1: Horizon & Importer Polish** | Month 2 | Importer scrollable dialog fits all screens; Horizon crop output is clean 1:1. | Browser visual tests, unit tests passing. |
| **M2: Database & Auth Go-Live** | Month 4 | CVs successfully save to PostgreSQL; unauthorized API routes return `401`. | Prisma migration runs clean; Security penetration audit. |
| **M3: Monetization Launch** | Month 6 | Stripe checkout successfully updates subscription states in DB. | Payment path simulation; webhook stress testing. |
| **M4: AI Features Release** | Month 9 | AI recommendations returned in under 2 seconds. | API response timeouts < 2000ms; user satisfaction > 85%. |
| **M5: Agency Portal Alpha** | Month 12 | Subdomain routing operates; multiple users join single tenant workspace. | Multi-user concurrent editor tests. |

---

## 4. Risks & Mitigations

* **Risk 1: Client-Side PDF Layout Incompatibilities**
  * *Impact*: High. Different browsers (Safari vs. Chrome) render HTML styles differently, leading to inconsistent multi-page breaks.
  * *Mitigation*: Fall back to server-side headless Chrome generation (Puppeteer on serverless Lambda) for all PDF downloads, utilizing client-side canvas only for real-time drafting.
* **Risk 2: Stripe Billing Webhook Delays**
  * *Impact*: Medium. Webhooks failing could result in users paying but their account remaining locked.
  * *Mitigation*: Implement webhook retries, a robust Sentry alert system, and a "Sync Billing" manual query button in the user profile page.
* **Risk 3: AI Generation Costs**
  * *Impact*: High. Massive user adoption could lead to high LLM api token costs.
  * *Mitigation*: Set monthly API budgets, enforce API token rate-limiting (e.g. 5 AI queries per user per day on Pro, zero on Freemium), and cache structural suggestions.
