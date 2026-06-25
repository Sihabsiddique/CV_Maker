# Implementation Stories: CVForge Resume SaaS Platform

This document breaks down the 15 core Product Epics of CVForge into granular, actionable implementation stories.

---

## Epic 1: Platform Foundation

### US-1.1: Clerk Auth Integration & User Account Provisioning
* **Story**: As a guest user, I want to sign up using Clerk SSO (Google, GitHub, or Passwordless), so that my workspace profile and database associations are securely provisioned.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a guest navigates to the signup screen,
  * **When** they authorize through Google SSO,
  * **Then** Clerk registers the user, redirects to `/api/auth/webhook`,
  * **And** a matching row is inserted in the PostgreSQL `User` and `Tenant` tables,
  * **And** they land on their primary `/dashboard` workspace.
* **Technical Tasks**:
  1. Initialize Clerk SDK parameters in app router layout files.
  2. Implement backend endpoint `/api/auth/webhook` validating Clerk web signatures.
  3. Create Prisma client query routines to insert User and default Tenant records.

### US-1.2: Row-Level Security & Tenant Data Segregation
* **Story**: As a workspace member, I want to query only resumes associated with my tenant space, so that other tenant data remains inaccessible.
* **Acceptance Criteria (Gherkin)**:
  * **Given** an authenticated user session for tenant `tenant-123`,
  * **When** they make an API request calling `GET /api/document`,
  * **Then** the SQL engine evaluates RLS rules matching `{ tenantId: 'tenant-123' }`,
  * **And** no resumes from `tenant-999` are returned.
* **Technical Tasks**:
  1. Write SQL migrations setting Row-Level Security rules on Tenant, Workspace, and CV tables.
  2. Modify Next.js serverless route middleware to inject the active `tenantId` session header.

---

## Epic 2: Resume Engine

### US-2.1: Zustand Schema Integrity & Zod Sanitization
* **Story**: As a developer, I want all modifications to the Zustand store CV state to pass Zod schema verification, so that bad data states are rejected.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user is filling out their CandidateProfile,
  * **When** they send an invalid email format (e.g. `invalid-email`),
  * **Then** the Zod schema fails validation,
  * **And** the Zustand state reject mutations, displaying a form warning.
* **Technical Tasks**:
  1. Define a strict `cvSchema.ts` validator object mirroring the `CVData` interface.
  2. Connect Zod schema rules to Zustand store hooks.

### US-2.2: Dynamic Section Re-Ordering
* **Story**: As a candidate, I want to drag and re-order the sections of my resume, so that I can prioritize work history over education depending on my target job.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a candidate is on the editor page,
  * **When** they drag the "Certifications" section to place it above "Education",
  * **Then** the Live Preview shifts the layout order instantly,
  * **And** the new order writes to the Zustand store array values.
* **Technical Tasks**:
  1. Refactor template render components to loop through a dynamic list mapping section keys.
  2. Store section ordering arrays inside the Zustand `CVData` store.

---

## Epic 3: Template Engine

### US-3.1: Global Appearance Controls Theme Overrides
* **Story**: As a user, I want to slide spacing and border parameters, so that my template layout scales instantly inside the visual preview.
* **Acceptance Criteria (Gherkin)**:
  * **Given** an editor panel displaying layout adjustment controls,
  * **When** the user changes the border width slider from 1px to 3px,
  * **Then** the preview sheet updates border layout variables inside standard CSS properties immediately,
  * **And** content reflows cleanly without breaking margin blocks.
* **Technical Tasks**:
  1. Connect input sliders inside `TemplateAppearanceControls.tsx` to active appearance store state.
  2. Bind state properties to dynamic style templates on the preview wrapper canvas components.

### US-3.2: Horizon Template Profile Photo Cropping Component
* **Story**: As a user editing the Horizon layout, I want to crop my profile photo, so that it outputs as a centered square on the resume preview.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a candidate selects the Horizon layout template,
  * **When** they upload a valid image file,
  * **Then** an image cropper dialog modal is rendered with 1:1 constraints,
  * **When** they crop and save,
  * **Then** the cropped image updates on the live preview page.
* **Technical Tasks**:
  1. Integrate the `react-easy-crop` component within a Dialog wrapper.
  2. Feed canvas crop data to state fields and save the Base64 image payload.

---

## Epic 4: Import System

### US-4.1: Viewport-Responsive Import Wizard Dialog
* **Story**: As an importing user on a constrained screen, I want the Import Wizard dialog to fit within the viewport height, so that the action buttons are never hidden.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user triggers the Import Wizard dialog on a small viewport,
  * **When** Step 3 (Extraction Report) loads,
  * **Then** the dialog header remains fixed at the top,
  * **And** the report body content becomes scrollable,
  * **And** action buttons ("Discard", "Continue") remain sticky at the bottom.
* **Technical Tasks**:
  1. Adjust class rules on dialog content wrappers to limit heights (`max-h-[90vh]`).
  2. Implement scrollable layouts (`overflow-y-auto`) on content and absolute placement on footer panels.

### US-4.2: Import Extraction Confidences Diagnostic Scoring
* **Story**: As a candidate, I want to see an accuracy score for parsed resume imports, so that I know which fields require manual corrections.
* **Acceptance Criteria (Gherkin)**:
  * **Given** the import parser finishes processing a file upload,
  * **When** they view the Extraction Report step,
  * **Then** the UI shows a confidence rating (e.g. 95%),
  * **And** highlights parsed fields with low confidence scores in red.
* **Technical Tasks**:
  1. Integrate confidence score weights logic inside the `ConfidenceScorer.ts` engine.
  2. Render warning badges on input forms for fields parsed below 70% confidence.

---

## Epic 5: PDF & DOCX

### US-5.1: High-Density Vector PDF Export
* **Story**: As a job seeker, I want to download my resume as a PDF, so that it matches my visual layout editor.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a candidate clicks the "Download PDF" button,
  * **When** the print engine executes,
  * **Then** a vector PDF is compiled, incorporating exact font sizes, styles, margins, and images,
  * **And** downloaded directly to their device.
* **Technical Tasks**:
  1. Connect React template layouts to `@react-pdf/renderer` rendering paths.
  2. Implement stream buffers client-side utilizing FileSaver blocks.

### US-5.2: OpenXML Word DOCX Compiler
* **Story**: As a candidate, I want to export my resume as a DOCX file, so that I can edit it in MS Word.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user clicks "Download DOCX",
  * **When** the OpenXML compiler executes,
  * **Then** it maps JSON fields into nested Table structures,
  * **And** downloads a clean, editable `.docx` file.
* **Technical Tasks**:
  1. Construct a standard DOCX compiling utility using the `docx` library primitives.
  2. Translate text markdown tags into clean paragraph lines.

---

## Epic 6: Template Marketplace

### US-6.1: Premium Lock-Gating UI & Stripe Verification
* **Story**: As a Freemium customer, I want to unlock locked templates by upgrading to Pro via Stripe, so that I can use premium designs.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a Freemium user selects a locked premium template (e.g., Horizon),
  * **Then** they see a "Lock" icon and a call-to-action upgrade button,
  * **When** they complete checkout in Stripe,
  * **Then** their database status updates, unlocking select premium templates.
* **Technical Tasks**:
  1. Create pricing model checks mapping billing keys to template selections.
  2. Connect redirect logic to Vercel stripe endpoints.

---

## Epic 7: ATS Analyzer

### US-7.1: Job Description Match Score Report
* **Story**: As a job seeker, I want to check my resume against a job description, so that I can identify and fill keyword gaps.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a candidate pastes a target JD into the ATS Analyzer panel,
  * **When** they click "Analyze Resume",
  * **Then** the engine outputs a percentage score matching keywords,
  * **And** displays missing technical keyword suggestions.
* **Technical Tasks**:
  1. Write a tokenization utility comparing word sets between resume and JD.
  2. Render warning charts highlighting matching stats.

---

## Epic 8: AI Assistant

### US-8.1: Gemini Inline Bullet Point Polish
* **Story**: As an editor, I want the AI assistant to polish my work descriptions, so that my resume bullet points sound more professional.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user highlights a bullet point in the editor,
  * **When** they select "AI Polish",
  * **Then** the system requests suggestions from Gemini,
  * **And** renders 3 optimized alternatives inside a choice list.
* **Technical Tasks**:
  1. Implement Serverless endpoint `/api/ai/polish` passing context prompts to Gemini SDK.
  2. Connect front-end actions to input selectors, tracking loading states.

---

## Epic 9: Autosave

### US-9.1: Debounced Background Autosave
* **Story**: As an active author, I want my changes saved automatically as I type, so that I don't lose data on accidental page refreshes.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a candidate updates a text field,
  * **When** they stop typing for 1.5 seconds,
  * **Then** the background autosave handler sends the updated JSON payload to `/api/document/save`,
  * **And** a "Saved" badge is displayed.
* **Technical Tasks**:
  1. Implement a custom React hook `useAutosave` that debounces database updates.
  2. Create a background saving queue inside Next.js API routes.

---

## Epic 10: Version History

### US-10.1: Resume Version Rollback
* **Story**: As a user, I want to view my resume edit history, so that I can restore the resume to a previous save state.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user is viewing the "Version History" panel,
  * **When** they select a save snapshot from 2 hours ago,
  * **Then** they see a visual difference comparison,
  * **When** they click "Restore Version",
  * **Then** the Zustand store updates, reverting the resume to the target state.
* **Technical Tasks**:
  1. Define database models tracking snapshot entries.
  2. Implement API handler to retrieve version arrays and process restore operations.

---

## Epic 11: Responsive Experience

### US-11.1: Responsive Layout Sidebar Navigation
* **Story**: As a user editing on a tablet screen, I want the edit panels and live previews to sit side-by-side or stack responsively, so that I can edit comfortably.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user is on a tablet screen width (e.g. 768px),
  * **Then** the template preview is hidden behind a toggle button,
  * **And** the edit form panels take up the full screen width,
  * **When** they click the toggle button,
  * **Then** the preview sheet slides in, overlaying the editor panels.
* **Technical Tasks**:
  1. Implement CSS media queries on editor layout containers.
  2. Add slide-over sidebar drawers for small viewport layouts.

---

## Epic 12: Settings

### US-12.1: Notification Preferences Panel
* **Story**: As a workspace admin, I want to configure notification settings, so that I only receive relevant update emails.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a user is on the account settings tab,
  * **When** they toggle off "Monthly PDF reports" and click "Save",
  * **Then** their database preferences are updated.
* **Technical Tasks**:
  1. Setup settings forms containing notification fields.
  2. Save configuration parameters inside PostgreSQL user profile tables.

---

## Epic 13: Performance

### US-13.1: Cropper Dynamic Import & WebP Optimizer
* **Story**: As a developer, I want to lazy-load the image cropper component, so that page load times remain fast.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a page loads the main editor workspace view,
  * **Then** the high-density image-cropping library scripts are not fetched,
  * **When** the user clicks "Upload Photo",
  * **Then** the cropper scripts are dynamically loaded and executed.
* **Technical Tasks**:
  1. Configure Next.js dynamic imports on the Image Cropper component.
  2. Validate initial Javascript bundle sizes using Webpack/Turbopack analyzer maps.

---

## Epic 14: Testing

### US-14.1: Automated CI Visual Regression Pipeline
* **Story**: As a lead developer, I want every pull request checked for visual styling shifts, so that layouts don't break across updates.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a developer submits a pull request,
  * **When** the pipeline checks run,
  * **Then** Playwright matches screenshots of the resume templates against baseline images,
  * **And** blocks merging if differences exceed a 2% pixel mismatch.
* **Technical Tasks**:
  1. Configure Playwright workflow triggers inside GitHub Actions.
  2. Establish visual baseline images directories for core templates.

---

## Epic 15: Deployment

### US-15.1: Database Additive Schema Migrations
* **Story**: As a DevOps engineer, I want database schema updates to run without locking tables, so that the live site remains responsive.
* **Acceptance Criteria (Gherkin)**:
  * **Given** a schema change introducing a new database field,
  * **When** the deploy pipeline executes,
  * **Then** DB updates run additive SQL steps (non-destructive),
  * **And** the live site continues to save document updates without errors.
* **Technical Tasks**:
  1. Write SQL migrations templates ensuring columns additions default to null.
  2. Implement auto-deployment triggers executing migration scripts during Vercel builds.
