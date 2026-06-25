# Product Epics: CVForge Resume SaaS Platform

This document defines the 15 core Product Epics of the CVForge Resume SaaS Platform.

---

## Epic 1: Platform Foundation
* **Objective**: Establish the multi-tenant database models, identity provider authentication gates, workspace boundaries, and basic authorization rules.
* **Scope**: Clerk SSO login/signup integration, Prisma multi-tenant relational schemas setup, Row-Level Security database constraints.
* **Non-Functional**: Authentication resolution edge latency < 50ms; strict database-level separation of organizational spaces.

## Epic 2: Resume Engine
* **Objective**: Define and manage the client-side state schema for all resume data fields, enforcing clean input schemas and state operations.
* **Scope**: Zustand resume store updates logic, data fields structure (biography, experiences, education, certifications, awards, audit engagements, publications), schema validations using Zod.
* **Non-Functional**: Full TypeScript compliance; zero implicit type casting.

## Epic 3: Template Engine
* **Objective**: Deliver a unified visual rendering layout system supporting multiple custom resume formats.
* **Scope**: Development of standard layout templates contracts, visual customization controls (typography sizes, line spacing heights, custom margin dimensions, color variables, borders).
* **Non-Functional**: Renders must run at 60fps; HTML outputs must preserve ATS semantic tags regardless of visual style custom settings.

## Epic 4: Import System
* **Objective**: Onboard users seamlessly by allowing them to import existing resumes in DOCX or PDF format.
* **Scope**: Drag-and-drop file uploaders, binary text extractions, layout structure parser blocks, dictionary token field-mappers, string normalizers, confidence score generation.
* **Non-Functional**: Document extraction time < 3 seconds; structure parsing accuracy target > 90%.

## Epic 5: PDF & DOCX
* **Objective**: Provide high-fidelity, high-density printable downloads matching visual preview panels.
* **Scope**: React-pdf client-side print rendering, OpenXML tables Word document compiler, server-side Headless Puppeteer print streaming, page break calculation overrides.
* **Non-Functional**: Export generation times < 2 seconds; print layout pages alignment matching visual preview templates.

## Epic 6: Template Marketplace
* **Objective**: Drive platform monetization by offering premium layouts locked behind pricing gates.
* **Scope**: Templates categorization dashboard, purchase redirects interfaces, stripe access permissions sync middleware.
* **Non-Functional**: Upgrade checkout loops validation < 200ms; zero caching of payment credentials on platform servers.

## Epic 7: ATS Analyzer
* **Objective**: Grade and analyze resumes against pasted job descriptions to optimize match rates.
* **Scope**: Keyword scanner algorithms, layout parser-obstacle checkers (flags columns, graphics, or bars that block parsing), match score dashboard widget.
* **Non-Functional**: Analysis reports compile times < 1.5 seconds.

## Epic 8: AI Assistant
* **Objective**: Integrate advanced generative AI algorithms to assist candidates in content creation.
* **Scope**: Gemini 1.5 Flash API connector setup, inline description writer, cover letter drafting, resume translator.
* **Non-Functional**: Prompt completion response time < 2.5 seconds; rate-limiting safeguards to prevent billing depletion.

## Epic 9: Autosave
* **Objective**: Guarantee that candidate resume inputs are saved in real-time without manual actions.
* **Scope**: Zustand mutation observer, state delta comparison buffers, debounced background HTTP POST saving gateway.
* **Non-Functional**: Autosave save trigger delay of 1.5 seconds; zero UI interface freeze during save transactions.

## Epic 10: Version History
* **Objective**: Allow candidates to track changes and roll back to previous resume states.
* **Scope**: Database snapshot models, changes delta logger, comparison layout views, recovery rollback APIs.
* **Non-Functional**: Database snapshot writes must complete in < 100ms; version list lookup < 150ms.

## Epic 11: Responsive Experience
* **Objective**: Enforce visual layout stability across all mobile, tablet, laptop, and desktop viewport boundaries.
* **Scope**: Grid column flow configurations, sidebar controls collapsed views, dialog maximum height viewport restraints with scrollable wrappers.
* **Non-Functional**: No content elements clipped or pushed offscreen; zero double scrollbars on dialog structures.

## Epic 12: Settings
* **Objective**: Provide custom settings interfaces for account, workspace, notification, and subscription management.
* **Scope**: Workspace members invite forms, email notice toggles, billing tier display portals.
* **Non-Functional**: Settings loading time < 100ms.

## Epic 13: Performance
* **Objective**: Keep the CVForge web application fast, fluid, and optimized according to Core Web Vitals.
* **Scope**: Component lazy-loading implementations, Redis CDN cache, database connection poolers.
* **Non-Functional**: LCP < 1.5s; INP < 100ms; CLS < 0.05.

## Epic 14: Testing
* **Objective**: Secure the codebase from regressions and bugs across code commits.
* **Scope**: Unit, integration, E2E Playwright, visual snapshot comparisons.
* **Non-Functional**: Test coverage threshold > 80% for frontend components, > 90% for parser engines.

## Epic 15: Deployment
* **Objective**: Maintain continuous delivery infrastructure supporting zero-downtime releases.
* **Scope**: GitHub Actions CI/CD pipeline triggers, Vercel deployments configurations, Prisma non-destructive additive DB migrations.
* **Non-Functional**: Automated deployment sequence must compile and run test validations in < 5 minutes.
