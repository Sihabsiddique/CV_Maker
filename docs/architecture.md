# System Architecture: CVForge Resume SaaS Platform

This document defines the system-wide architecture and modular design of the CVForge enterprise SaaS platform.

---

## 1. System Modules Design

### Authentication Module
* **Identity Provider**: Clerk Federated Identity (OAuth2, MFA, Passwordless SSO).
* **Tenant Isolation**: On signup, Clerk hooks trigger workspace provisioning. Every query filters dynamically against the active `tenantId` extracted from JWT claims.
* **Role-Based Access Control (RBAC)**: Enforced via middleware checking token permissions mapping to `OWNER`, `ADMIN`, `MEMBER`, and `VIEWER`.

### Resume Engine
* **Core Model**: Handles structured JSON objects representing biographical records, publications, and professional histories.
* **Layout Calculations**: Real-time bounding rect trackers compute text height calculations to handle pagination overflow dynamically in the DOM.

### Template Engine
* **Registry Pattern**: Implements a standard component contract. All templates register in a static config directory, sharing styling props and responsive sizing layouts.
* **Custom Customizer**: Connects parameters (fonts, colors, borders) directly to CSS variable overrides on preview sheet wrappers.

### PDF Engine
* **Client-Side Rendering**: Uses `@react-pdf/renderer` in browser threads to deliver real-time vector downloads.
* **Server-Side Generation**: A headless Chromium (Puppeteer) cluster running on Vercel Serverless handles bulk high-density, vector-graphics printing.

### DOCX Engine
* **XML Builder**: Converts raw resume JSON structure to Microsoft Word OpenXML format client-side using `docx` package structures, guaranteeing alignment across MS Word and Google Docs.

### Import Engine
* **Extraction Pipeline**: Reads file streams and delegates work sequentially to the structural parser, smart mapper dictionary, and text normalizer, computing confidence metrics.

### OCR Engine
* **Raw Image Parser**: Integrates Tesseract.js (client-side) or Google Cloud Vision API (server-side serverless) to extract text layers from scanned image-only PDFs before feeding the Import Engine.

### ATS Engine
* **Keyword Matching**: Tokenizes job descriptions and compares frequencies with resume items.
* **Parsing Integrity Auditing**: Scans layout elements to flag tables, vertical bars, or icons that disrupt standard parser structures.

### AI Engine
* **GenAI Provider**: Gemini 1.5 Flash API connector.
* **Capabilities**: Core modules for bullet point polishing, automatic cover letter generation, and multi-language translation.

### Theme Engine
* **Visual Palette Handler**: Tailwind CSS v4 variables system.
* **Modes Selector**: Dark/light editor settings stored locally, independent of target resume preview styles.

### Version History
* **Snapshot Store**: Tracks resume document JSON histories using a Git-like delta model (`Version` database records linked to CVs). Allows users to roll back to past save points.

### Autosave
* **Debounced Sink**: Listens to state changes in the Zustand store, queuing save operations and executing batch API requests after 1.5 seconds of user inactivity.

### Analytics
* **Dashboard Instrumentation**: Tracks resume downloads, views, and parsing accuracy metrics. Integrates Vercel Web Analytics.

### Settings
* **Configuration Profiles**: Handles user notification bounds, billing options, workspace details, and profile parameters.

### Notifications
* **Transactional Email/In-App Alerting**: Leverages Resend API or Amazon SES. Broadcasts system status, import reports, and invoice reminders.

---

## 2. SYSTEM LAYOUTS & DATA FLOWS

### Folder Structure (SaaS Expansion Target)
```
cvforge/
├── src/
│   ├── app/                      # App router directory
│   │   ├── api/                  # Serverless endpoint handlers
│   │   │   ├── auth/             # Clerk callback hooks
│   │   │   ├── billing/          # Stripe webhooks and checkout routes
│   │   │   ├── document/         # CRUD endpoints, versions, autosave
│   │   │   ├── import/           # OCR, Mammouth, and parse functions
│   │   │   └── ai/               # Gemini prompt pipelines
│   │   ├── (auth)/               # Login/Signup routing groups
│   │   ├── (dashboard)/          # User and workspace dashboards
│   │   └── editor/               # Main workspace editor interface
│   ├── components/
│   │   ├── profile-photo/        # Cropping and canvas wrappers
│   │   └── ui/                   # Radix primitive components
│   ├── exports/                  # PDF/DOCX compiler services
│   ├── services/                 # Third-party integrations
│   │   ├── ai-client.ts          # Gemini SDK connector
│   │   ├── billing-stripe.ts     # Stripe API manager
│   │   └── storage-s3.ts         # AWS S3 file manager
│   ├── store/                    # Zustand client-state controllers
│   ├── types/                    # Domain schemas (TypeScript files)
│   └── utils/                    # Independent utility functions
```

### Data Pipeline Flow
```
[User Uploads PDF] 
       │
       ▼
[OCR Engine / pdfParser] ────► [Structured Text Array]
                                       │
                                       ▼
[Import Engine Parser] ──────► [DocumentStructureAnalyzer] 
                                       │
                                       ▼
[SmartFieldMapper] ──────────► [DataNormalizer] ────► [Confidence Score]
                                                            │
                                                            ▼
[Zustand Store] ◄──────────────────────────────────── [User Review]
       │
       ├──────────────► [Autosave Module] ──────────► [PostgreSQL Database]
       │
       ▼
[Rendering Engine] ──────────► [PDF / DOCX Compilers] ──► [File Download]
```

### State Management Flow
```
   User Types Content ────► UI Input Components
                                 │
                                 ▼
                     Zustand Store (useCVStore)
                       [Immutable Deep Merge]
                                 │
                 ┌───────────────┴───────────────┐
                 ▼                               ▼
      Live Preview Re-render           Debounced Save Trigger
       (DOM Canvas Updates)                 (Delay 1500ms)
                                                 │
                                                 ▼
                                        API Server /api/document
                                                 │
                                                 ▼
                                        PostgreSQL Database
```

---

## 3. ENGINE SEPARATION & API DETAILS

### API Gateway Layer
All backend endpoints are structured REST routes protected by secure token middlewares:

* `POST /api/auth/webhook`: Clerk webhook updating local users/workspaces databases.
* `GET /api/document`: Retrieves CV documents belonging to active workspace scope.
* `POST /api/document/[id]/save`: Receives JSON payload from Autosave engine.
* `POST /api/document/[id]/version/rollback`: Reverts CV to target version snapshot ID.
* `POST /api/import/file`: Endpoint receiving multipart files, executing OCR/Parsers, returning structured data.
* `POST /api/ai/audit`: Performs ATS alignment check of CVData JSON against target JD text.
* `POST /api/billing/checkout`: Starts Stripe subscription session.
* `POST /api/billing/webhook`: Handles Stripe subscription status notifications.

### Service Layer Separations
* **DocumentParserService**: Decouples Mammoth (DOCX) and pdfParser libraries from routing controllers.
* **AIService**: Manages Gemini AI prompts execution context, rate limiting checks, and token count optimization logic.
* **StorageService**: Coordinates S3/R2 presigned URL generation, mime-type verification, and cleanup tasks.
* **ExportService**: Abstracts PDF sheet layouts generation and openXML DOCX creation.

### Storage Layer Architecture
* **Relational Database**: PostgreSQL. Indexes defined on search fields: `tenantId`, `userId`, `workspaceId`, `cvId`.
* **Database Models Constraints**:
  * Raw candidate resume data must align strictly to the `CVData` interface.
  * Multi-tenant security policies mandate that every query includes `{ tenantId: session.orgId }`.
* **Object Store**: Storage bucket structured by organization: `s3://cvforge-assets/{tenantId}/{userId}/photos/{imageId}.webp`.

### Rendering Engine Flow
```
                             [Zustand State Update]
                                       │
                       ┌───────────────┴───────────────┐
                       ▼                               ▼
            Client Preview Sheet             Server Headless PDF
            (Standard HTML + CSS)           (Puppeteer API Worker)
                       │                               │
                       ▼                               ▼
               Browser Renderer                 Headless Chrome
             (Dynamic CSS vars)               (Print-to-PDF Stream)
                       │                               │
                       ▼                               ▼
            Real-time User Canvas             High-density Vector PDF
```

---

## 4. DESIGN RELATIONSHIPS & DEPENDENCIES

### Dependency Diagram
```
                       +-----------------------------+
                       |        App Page Editor      |
                       +-----+-----------------+-----+
                             |                 |
                             v                 v
               +-------------+----+      +-----+-------------+
               |  Editor Form Hub |      |   Preview Canvas  |
               +-------------+----+      +-----+-------------+
                             |                 |
                             v                 v
               +-------------+----+      +-----+-------------+
               | Zustand State    |◄─────|   Template Layout |
               | (useCVStore)     |      |   (Horizon/Exec)  |
               +-------------+----+      +-------------------+
                             |
                             v
               +-------------+----+
               |   Service Layer  |
               | (AI/Export/Save) |
               +------------------+
```

---

## 5. PLATFORM SCALABILITY STRATEGY
1. **Headless Chrome Pools**: Offload Puppeteer operations from Next.js serverless functions onto an isolated containerized service pool (e.g. Browserless.io) to bypass memory execution limits.
2. **Postgres Connection Resiliency**: Enforce connection pooling (Prisma Accelerate or PgBouncer) to prevent database depletion under massive concurrent edit sessions.
3. **Edge Asset Distributions**: Distribute template assets, profile photos, and compiled PDFs via Cloudflare CDN edge caching.
4. **Task Queuing**: AI audits and DOCX parsing operations run asynchronously, preventing browser-thread locking.
