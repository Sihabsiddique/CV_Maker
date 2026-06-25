# Security Guidelines & Compliance: CVForge

This document outlines the security controls, validation rules, and compliance standards enforced in CVForge.

---

## 1. Regulatory Compliance (GDPR & CCPA)
CVForge handles sensitive candidate data defined as Personally Identifiable Information (PII) under GDPR and CCPA (full name, address, contact details, work history, and photos). We enforce the following rules:

* **Data Minimization**: Do not request or store sensitive personal information such as national ID numbers, birth dates, or demographic traits unless explicitly requested by specific local templates (e.g. government formats).
* **Right to Erasure (To Be Forgotten)**: Implementing the "Delete Account" option immediately deletes all associated database rows (Tenant, Workspace, User, Resumes) and purges S3 cropped photos.
* **Right to Portability**: Users can export their CV data at any time as a raw, structured JSON file.
* **Consent Banner**: Implement a cookie/consent consent tracker for cookie analytics.

---

## 2. Authentication & API Security

### A. JWT Validation & Middleware
We leverage Clerk Identity Federation. All API requests must resolve user authentication before executing DB operations:

```typescript
import { auth } from '@clerk/nextjs/server';

export async function POST(req: Request) {
  const { userId, orgId } = await auth();
  
  if (!userId) {
    return new Response('Unauthorized Access', { status: 401 });
  }
  
  // Enforce Tenant segregation in DB
  const resumes = await db.cV.findMany({
    where: { workspace: { tenantId: orgId } }
  });
  
  return Response.json(resumes);
}
```

### B. Role-Based Access Control (RBAC)
* **Owner/Admin**: Add/Remove users, cancel subscriptions, configure corporate styles.
* **Member**: Create, update, import, and delete resume documents.
* **Viewer**: View-only permissions inside workspaces (for reviews and evaluations).

---

## 3. Vulnerability Mitigation Strategies

### A. XSS (Cross-Site Scripting) Prevention
Resumes render candidate inputs directly. To prevent injected script executions:
* Escape all text variables rendered in PDF previews.
* Sanitize custom rich-text inputs in descriptions utilizing `DOMPurify` before writing to the Zustand store.
* Do not use `dangerouslySetInnerHTML` on user-editable fields unless fully sanitized.

### B. SQL Injection Mitigation
* Always query using the Prisma ORM query builder. Prisma generates parameterized queries, rendering SQL injection vectors impossible.
* Avoid raw SQL queries (`prisma.$queryRaw`) unless strictly required. If utilized, bind parameters explicitly.

### C. API Rate Limiting
Prevent brute-force scanning, AI billing depletion, and DDoS attacks:
* Run rate-limiting middleware at the Vercel Edge using Redis counters.
* **Limits Configuration**:
  * Default Auth routes: 100 requests per 15 minutes per IP.
  * AI Polish endpoints: 10 requests per 10 minutes per User.
  * PDF generation endpoints: 30 requests per minute per IP.

---

## 4. Binary Storage Security (Profile Photos)
To secure uploaded images inside the S3/R2 storage:
* Do not make the storage bucket publicly writeable.
* Leverage **AWS Presigned URLs** for client-side uploads. The client requests a temporary write-only URL from the backend API, uploads the image directly to S3, and references the clean public CDN URL in the database.
* Configure S3 Object Ownership rules to block execution of non-image file uploads (validate MIME signatures on upload: `image/jpeg`, `image/png`, `image/webp`).

---

## 5. Continuous Dependency Scanning
* Run `npm audit` as a blocking gate in all pull request actions pipelines to check for package vulnerability warnings.
* Configure **Dependabot** alerts to automatically flag and submit PRs for outdated libraries.
