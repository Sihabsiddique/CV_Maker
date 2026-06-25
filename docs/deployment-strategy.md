# Deployment Strategy: CVForge Resume SaaS Platform

This document describes the hosting infrastructure, release process, and continuous deployment workflows for CVForge.

---

## 1. Hosting Infrastructure Architecture
CVForge uses a global multi-region serverless infrastructure configuration to guarantee low latency and high availability:

* **Frontend & Serverless Handlers**: Hosted on **Vercel**. React pages are server-side rendered (SSR) or statically generated (SSG) at edge nodes. Next.js API Routes run inside regional AWS serverless execution contexts.
* **Relational Database**: **Supabase PostgreSQL** or **AWS RDS Aurora Serverless** cluster. Concurrency connection bottlenecks are bypassed using a PGpooler configuration.
* **Binary Storage**: **AWS S3** or **Cloudflare R2** with Global CDN cache routing for user profile images and static template resources.
* **Authentication Platform**: Managed tenant accounts configured globally via **Clerk**.

```
                           +------------------------+
                           |  Vercel Edge Network   |
                           +-----------+------------+
                                       |
                     +-----------------+-----------------+
                     |                                   |
                     v                                   v
        +------------+-----------+          +------------+-----------+
        | Serverless API Gateway |          |   R2 / S3 Binary Store  |
        +------------+-----------+          +------------------------+
                     |
                     v
        +------------+-----------+
        |  PostgreSQL / Prisma   |
        +------------------------+
```

---

## 2. CI/CD Deployment Pipeline
All deployments are managed via **GitHub Actions** connected directly to the Vercel deploy API.

### Git Branch Triggers
* **Feature Branches**: Trigger isolated Vercel **Preview Deployments** on every push.
* **dev Branch**: Deploys automatically to the **Staging environment** after passing core tests.
* **main Branch**: Deploys to the **Production environment** upon pull request approval from dev.

### Deployment Quality Gates
```
                       +-------------------------------+
                       |  1. Developer Pushes to PR    |
                       +---------------+---------------+
                                       |
                                       v
                       +---------------+---------------+
                       | 2. GitHub Actions Integration |
                       |    Lint, TypeCheck, Unit Tests|
                       +---------------+---------------+
                                       |
                                       v
                       +---------------+---------------+
                       |  3. Vercel Preview Deploy     |
                       |    Automated Playwright E2E   |
                       +---------------+---------------+
                                       |
                                       v
                       +---------------+---------------+
                       |  4. Maintainer Review & Merge |
                       |    Prod Deploy & Sentry alert |
                       +-------------------------------+
```

---

## 3. Safe Database Migrations Protocol
To prevent site outages and table locking when applying Prisma DB schema upgrades in a multi-tenant environment, we follow these non-destructive steps:

1. **Write Only Additive Schema Alterations**: Do not delete or rename columns directly. Addition of new tables or nullable fields is preferred.
2. **Deploy Code Before Destructive DB Refactoring**: Double-write data changes first. For example, if changing a field, configure the backend to write to both the old and new field, deploy the code, migrate old data, and then deprecate the old column in the next sprint.
3. **Execution Script**:
   ```bash
   # 1. Generate local prisma SQL migration script
   npx prisma migrate dev --create-only
   
   # 2. Review generated SQL manually
   
   # 3. Apply migration to staging DB in CI pipeline
   npx prisma migrate deploy
   ```

---

## 4. Rollback Plan
If production metrics reveal high error rates or database degradation after a release:
* **Immediate Frontend Rollback**: Execute instantaneous rollbacks via the Vercel Dashboard by selecting the previous successful deployment and clicking "Redeploy to Production". This does not rebuild the assets, taking less than 10 seconds.
* **Database Fixes**: Since schema modifications are additive, rolling back frontend code will not cause database syntax failures. If database rollback is necessary, run a backward-compatible migration script.

---

## 5. Monitoring & Observability
* **Error Tracking**: **Sentry** is integrated in both the Next.js frontend and serverless backend API handlers to capture uncaught exceptions.
* **Real-time User Analytics**: **Vercel Web Analytics** tracks Web Vitals (LCP, FID, CLS) and user usage patterns.
* **Performance Dashboard**: **Datadog** or **Logflare** collects serverless execution durations, memory spikes, and slow PostgreSQL queries.
* **Billing Auditing**: Stripe Event Logs map user actions to Stripe webhook responses to prevent lost transactions.
