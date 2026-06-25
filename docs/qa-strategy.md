# QA Strategy: CVForge Resume SaaS Platform

This document defines the system-wide quality assurance strategy, verification methodologies, validation protocols, and release checklists for CVForge.

---

## 1. TESTING LEVELS & TARGET SPECIFICATIONS

### Unit Testing
* **Objective**: Validate the logic of modular functions, parsing formulas, date transformers, and Zod validators in isolation.
* **Scope**: 
  * Schema parsers and text segmenters inside `src/services/import/`.
  * Zustand store mutators and actions inside `src/store/cvStore.ts`.
  * Date comparison libraries and formatting helpers inside `src/utils/`.
* **Coverage Goal**: Minimum 90% branch coverage on all helper utilities and parsing components.

### Integration Testing
* **Objective**: Verify correct data synchronization and state communication between multiple components and the Zustand store.
* **Scope**: 
  * Forms panel fields input binding and validation errors updates in `cv-editor`.
  * Accordion components expand states and fields dynamic additions/deletions.
  * Image upload cropping bounds coordinates sync with state fields.
* **Coverage Goal**: Minimum 85% coverage on interactive component controllers.

### End-to-End (E2E) Testing
* **Objective**: Confirm that end-to-end user workflows execute successfully without errors.
* **Scope**: 
  * Signup -> Onboarding -> Create Workspace.
  * Upload Document -> Parse text -> Review Diagnostic Report -> Update Zustand Store -> Rerender Preview.
  * Choose Horizon Template -> Upload Image -> Crop -> Verify Preview Rerender -> Click Download PDF.
  * Click Upgrade -> Complete Mock Stripe Transaction -> Confirm unlocked premium templates status.

### Regression Testing
* **Objective**: Guarantee that new feature implementations or style adjustments do not break existing components.
* **Scope**: 
  * Verifying that modifications to the Horizon photo cropping feature do not alter the layout variables of the Executive or Prestige templates.
  * Checking that updates to import data normalizers preserve character alignments in existing resume JSON models.

### Performance Testing
* **Objective**: Enforce application speed, interactivity stability, and latency targets under load.
* **Scope**: 
  * Core Web Vitals profiling: LCP (< 1.5s), INP (< 100ms), CLS (< 0.05).
  * High-density concurrent PDF downloads: testing serverless generation latency.
  * Database query durations: profiling slow database index joins.

### Accessibility (a11y) Testing
* **Objective**: Ensure WCAG 2.1 AA compliance across all screens.
* **Scope**: 
  * Screen reader compatibility on forms inputs and control sliders.
  * Keyboard navigation support (tab orders, focus traps on dialogs, modal exits using standard buttons).
  * Color contrast ratios: checking control panels labels and templates dark styles.

---

## 2. SPECIALIZED COMPONENT VALIDATIONS

### PDF Validation
1. **Visual Alignment check**: The exported PDF layout must match the editor Live Preview page alignment pixel-for-pixel.
2. **Text Searchability check**: Ensure the PDF is exported as a vector document containing selectable text layers. Scanned raster exports are rejected.
3. **Embed Resolution check**: Cropped candidate profile photos must embed without compression pixelations.
4. **Pagination boundaries check**: Headings or bullet items must not split on page boundaries. Apply page-break prevention styles.

### DOCX Validation
1. **Structure Layout check**: The DOCX file must convert text formatting into standard OpenXML tables. Bullet lists must map to standard Word list bullets.
2. **Margin controls check**: Standard page margins (e.g. 1 inch) must be set natively in the document structure, not simulated using whitespace spacing.
3. **Application compatibility check**: Files must render consistently in Microsoft Word (Desktop/Web) and Google Docs.

### Cross Browser Validation
1. **Chromium Engine (Chrome, Edge)**: Verify full functionality of HTML5 canvas croppers and print dialog components.
2. **WebKit Engine (Safari Desktop/Mobile)**: Check that CSS line-heights, flexbox properties, and print styles compile correctly.
3. **Gecko Engine (Firefox)**: Ensure slider inputs, drag-and-drop operations, and dialog modals behave cleanly.

### Responsive Validation
1. **Grid Reflow check**: Sizing grids must collapse dynamically from side-by-side structures to single-column views on mobile screens (< 768px).
2. **Scroll Limits check**: The Import Wizard and all dialog modals must fit within viewports without pushing action buttons off-screen. Apply strict scroll heights limits on modal contents.
3. **Menu drawers check**: Navigations panels must compress into toggleable overlay drawers on constrained screens.

### Import Validation
1. **Data Accuracy check**: Evaluates how parsed data fields match the source file. Verify name, email, phone, experiences, and education mapping.
2. **Diagnostic report check**: Confirm that low confidence parse outputs display clear indicators to guide candidate verification.
3. **File constraints check**: Verify graceful rejection errors on uploaded files exceeding 5MB, password-protected docs, or corrupt archives.

### Template Validation
1. **Appearance Customization check**: Adjusting sliders (padding, spacing, margins, borders) must adjust layout visual parameters immediately without breaking text wraps.
2. **Content Scaling check**: Ensure text wrapping rules function properly for candidate profiles with unusually long titles or bullet lists.
3. **Theme Variables check**: Confirm template colors scale cleanly when switching between light and dark modes.

---

## 3. COMPLETE RELEASE QA CHECKLIST

During each release candidate cycle, QA engineers must run the following manual and automated tests. Any test failure blocks deployment.

| Category | Test ID | Description / Verification Steps | Expected Result | Testing Level |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | QA-AUTH-01 | Sign up with Clerk authentication callback | New user row and default workspace provisioned in PostgreSQL | E2E |
| **Auth** | QA-AUTH-02 | Attempt to fetch data from different organization | API returns `401 Unauthorized` or `403 Forbidden` response | Integration |
| **Editor** | QA-EDIT-01 | Add, edit, and delete experience list entries | Zustand store updates, list count alters, preview sheet redraws | Unit / UI |
| **Editor** | QA-EDIT-02 | Input invalid email or phone into contact fields | Form flags inline validation error; store rejects save action | Integration |
| **Horizon** | QA-PHOTO-01 | Upload profile photo, zoom/rotate, apply crop | Canvas compiles 1:1 image; preview sheet updates immediately | E2E / UI |
| **Horizon** | QA-PHOTO-02 | Change layout from Horizon to Executive | Profile photo editor inputs hide; resume state data persists | UI |
| **Wizard** | QA-IMP-01 | Import messy DOCX resume file | Text extracts, normalizes, confidence rating displays in report | E2E / Import |
| **Wizard** | QA-IMP-02 | Constrain browser height to 650px in Wizard | Header fixed, body scrolls, footer action buttons remain sticky | Responsive |
| **Settings** | QA-SET-01 | Move typography size, weight, and margin sliders | CSS variables updates on preview wrapper; layout adapts | Integration |
| **Settings** | QA-SET-02 | Toggle "Show Page Breaks" setting | Dotted line indicators render on preview boundaries | UI |
| **Exports** | QA-EXP-01 | Click download PDF on multi-page resume | Document downloads; page count matches editor preview sheet | E2E |
| **Exports** | QA-EXP-02 | Download DOCX and verify layouts in Google Docs | Layout alignments and bullet list formats match styles | DOCX |
| **AI** | QA-AI-01 | Request Gemini inline description suggestions | Loader triggers, AI returns 3 alternatives, accepts update | E2E |
| **Billing** | QA-BILL-01 | Trigger Stripe Upgrade loop on Freemium account | User redirects to stripe checkout; billing hook triggers Pro status | E2E |
| **Save** | QA-SAVE-01 | Type in text fields, wait 1.5 seconds | Autosave executes; db saves changes; "Saved" status badge displays | Integration |
| **History** | QA-HIST-01 | Open Version History panel, select snapshot | Changes delta diff displays; restore returns resume state | E2E |
| **a11y** | QA-A11Y-01 | Navigate Dialog modals using Keyboard only | `Tab` cycles inputs, `ESC` closes, focus returns to trigger | Accessibility |
| **Performance**| QA-PERF-01 | Verify Core Web Vitals parameters | LCP < 1.5s, INP < 100ms, CLS < 0.05 on page audits | Performance |
