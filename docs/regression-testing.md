# Regression Testing Protocol: CVForge

This document establishes the strict validation scripts, visual checkpoints, and automated tests that must run before any feature implementation or code modification is merged. **No regression bugs are allowed on CVForge.**

---

## 1. MANDATORY VERIFICATION INVARIANT
> [!WARNING]
> Before modifying or implementing any feature, developers and CI engines must execute the automated test suites to verify that core legacy subsystems remain 100% functional. Any regression in formatting, parsing, or billing will automatically block release cycles.

---

## 2. SYSTEM-WIDE REGRESSION CHECKPOINTS

### Existing Templates
* **Validation**: Rerendering CV templates (Executive, Prestige, Horizon) must preserve custom typography scales and borders.
* **Checks**:
  * Verify that section headers render inline without overlapping body text.
  * Ensure bullet points align consistently inside columns across all layout sheets.
  * Target zero overflow errors when rendering extremely long company names or descriptions lists.

### Existing PDF
* **Validation**: The PDF export engine must produce matching layout designs.
* **Checks**:
  * Confirm the downloaded PDF contains vector selectable text nodes. Scanned image-only PDFs are rejected.
  * Verify page margins (Top, Bottom, Left, Right) correspond strictly to appearance store parameters.
  * Run byte-length checks to ensure generated documents are non-empty and uncorrupted.

### Existing DOCX
* **Validation**: DOCX downloads must open cleanly inside Google Docs and Microsoft Word.
* **Checks**:
  * Ensure document bullet list items map to standard Word list markers.
  * Check that document layout tables use relative widths to prevent column clippings.
  * Verify page margins are defined natively in the document properties rather than simulated using carriage returns.

### Import Wizard
* **Validation**: Wizard steps flow, file parse handlers, and reports views must execute cleanly.
* **Checks**:
  * Verify uploading resumes (DOCX/PDF) parses personal profiles, job histories, and skill sets with confidence reports.
  * Ensure validation badges highlight low confidence parsed values in red.
  * Reject invalid file types (e.g. zip, txt) or files exceeding 5MB with clean error messages.

### Autosave
* **Validation**: Background saves must execute automatically during user typing.
* **Checks**:
  * Confirm that edits to text fields trigger background autosaves after 1.5 seconds of user inactivity.
  * Verify that autosave API requests `/api/document/save` deliver payload deltas without blocking the editor UI thread.
  * Ensure a "Saved" status badge updates in the toolbar upon successful database synchronization.

### Preview
* **Validation**: The editor preview sheet must adapt dynamically to settings panel sliders.
* **Checks**:
  * Verify typography size, family, and line height slider updates reflow the preview canvas dynamically.
  * Confirm the page break indicators render precisely at printable page divisions when toggled.
  * Ensure the DOM preview canvas updates at 60fps without layout shifts.

### Responsive Viewports
* **Validation**: Viewport dimensions variations must not break controls or clip buttons.
* **Checks**:
  * Verify the Import Wizard modal does not exceed the browser viewport height on small screens (e.g. height = 650px).
  * Confirm the dialog header remains fixed, the body scrolls internally, and the footer action buttons remain sticky at the bottom.
  * Ensure edit sections wrap cleanly from grid layouts into vertical arrays on mobile widths (< 768px).

### Download Subsystem
* **Validation**: Export click actions must trigger client file downloads immediately.
* **Checks**:
  * Confirm click events on "Download PDF" and "Download DOCX" execute without freezing the browser tab.
  * Verify file-saver streams close cleanly, writing valid binaries to the browser download folder.

### Template Switching
* **Validation**: Switching layouts must preserve data integrity and swap visual variables.
* **Checks**:
  * Verify that toggling between templates (Executive, Prestige, Horizon) preserves all input values in the Zustand store.
  * Confirm template specific properties (e.g. Profile Photo section in Horizon) appear and disappear correctly during swaps.
  * Validate that visual settings variables (e.g. name color) reset or transfer correctly according to template layouts rules.

### Image Upload
* **Validation**: Image file validations and crop coordinates calculation must remain precise.
* **Checks**:
  * Verify uploading valid JPG, PNG, or WEBP photos opens the 1:1 cropping canvas modal.
  * Confirm the cropped outputs compile to high-resolution WebP formats under 400x400 pixels before database saves.
  * Reject non-image uploads or files exceeding 5MB gracefully.

### Theme Settings
* **Validation**: Light/Dark editor themes toggling must occur instantly.
* **Checks**:
  * Verify the "Editor Mode" toggle changes the background classes of the form panel wrappers immediately.
  * Ensure resume sheet preview variables (white background, dark text) remain unaffected by editor theme changes.

---

## 3. REGRESSION EXECUTION COMMANDS

During developer validation checks, run the following commands sequentially to confirm platform builds stability:

```bash
# 1. Clean build directory and node modules cache
npm run clean

# 2. Run TypeScript compiler to ensure strict typing compliance
npx tsc --noEmit

# 3. Execute ESLint check rules
npm run lint

# 4. Run Jest unit test suites (Core normalizers, state store hooks)
npm run test:unit

# 5. Run Playwright E2E visual regression checks (Chrome, Safari, Firefox layouts)
npx playwright test
```
