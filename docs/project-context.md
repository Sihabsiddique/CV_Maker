# CVForge Permanent System Memory & Project Context

This document is the absolute single source of truth (SSOT) and permanent memory for the CVForge Resume SaaS Platform. It establishes architectural invariants, strict coding rules, style guidelines, and execution strategies. **Every developer and AI agent must review and adhere to this document before starting any implementation.**

---

## 1. STRATEGIC POSITIONING

### Project Vision
CVForge is an enterprise-grade Resume SaaS platform designed to transform resume creation from a formatting headache into an optimization science. The platform guarantees that resumes look stunning to human eyes (using custom-designed layouts and interactive controls) while remaining perfectly structured for machine readers (Applicant Tracking Systems - ATS).

### Mission
To bridge the gap between job seekers and recruitment algorithms by delivering pixel-perfect styling controls, precise PDF/DOCX compiler engines, and AI-enabled parsing checks that eliminate formatting errors and maximize keyword alignment.

### Target Users
1. **Individual Professionals (B2C)**: Job seekers demanding modern templates, easy customization, profile photo enhancements, and rapid exports.
2. **Educational Partners & Bootcamps (B2B)**: Organizations providing white-labeled resume workspaces and templates to students.
3. **Talent Teams & Agencies (B2B SaaS)**: Recruiters importing candidate profiles, rewriting sections using AI, and exporting them in standardized corporate styles.

---

## 2. ARCHITECTURAL FOUNDATIONS

### Architecture Principles
1. **Logical Separation of Concerns**: The platform cleanly decouples the editing controls interface (Form Segments) from the preview rendering engines (PDF/DOCX templates).
2. **Single State Source of Truth (SSOT)**: Client-side interactive states reside exclusively within a centralized Zustand store. Components sync with the store rather than tracking duplicate local values.
3. **Deterministic Rendering**: Resume previews must compile deterministically from a single structured JSON payload (`CVData`) and appearance parameters (`AppearanceSettings`).
4. **Data Isolation**: All operations must respect tenant boundaries. Multi-tenant database layers must employ Row-Level Security (RLS) driven by Tenant IDs.

### Technology Stack
* **Core Framework**: React 19, Next.js (App Router), TypeScript.
* **State Management**: Zustand v5 (Reactive, client-side store).
* **Styling Layer**: Tailwind CSS v4 (Using CSS-first theme configuration), Vanilla CSS custom properties.
* **Document Compilation**: `@react-pdf/renderer` (PDF rendering), `docx` (Word processing), `mammoth` (DOCX extraction), `react-pdftotext` (PDF text extraction).
* **Image Processing**: `react-easy-crop` (1:1 crop canvas bounds).
* **Form Management**: React Hook Form, Zod (Validation schemas).
* **Identity & Billing**: Clerk (Multi-tenant auth), Stripe (Subscription checkouts).

---

## 3. PROJECT STRUCTURE & STANDARDS

### Folder Structure
All source code resides inside the `cvforge` directory:

```
cvforge/
├── docs/                      # Permanent documentation and specifications
│   ├── project-context.md     # This file (Single Source of Truth)
│   └── ...                    # Specific technical guides (architecture, qa, etc.)
└── src/
    ├── app/                   # Next.js App Router (Layouts, routes, APIs)
    ├── components/            # UI components
    │   ├── core/              # Shared layouts, footers, headers
    │   ├── cv-editor/         # Form controllers and sections (Skills, Work, etc.)
    │   ├── cv-preview/        # Document visual templates wrappers
    │   ├── cv-settings/       # Appearance dials and knobs
    │   ├── profile-photo/     # Horizon image upload/cropper
    │   ├── templates/         # Visual Template layout sheets (Horizon, Executive, etc.)
    │   └── ui/                # Atomic design elements (dialog, inputs, sliders)
    ├── exports/               # PDF & DOCX compile engines
    ├── services/              # External integrations
    │   └── import/            # Parsers, Normalizers, Smart Mapper algorithms
    ├── store/                 # Zustand store managers (cvStore.ts)
    ├── types/                 # TypeScript type interfaces (cv.types.ts)
    └── utils/                 # Pure helper functions (date utilities, helpers)
```

### Naming Conventions
* **React Components**: PascalCase (e.g., `SkillsSection.tsx`, `ImageCropperModal.tsx`).
* **Source/Helper Files**: camelCase or kebab-case (e.g., `cvStore.ts`, `docxParser.ts`).
* **Variables & Functions**: camelCase (e.g., `updateCVData`, `activeTemplateId`).
* **Global Constants**: UPPER_SNAKE_CASE (e.g., `MAX_FILE_SIZE_BYTES`).
* **TypeScript Interfaces**: PascalCase (e.g., `CVData`, `AppearanceSettings`). Do not prefix with `I`.

### Coding Rules
1. **Strict Type Safety**: Set `strict: true` in `tsconfig.json`. Explicitly type all variables, arguments, and component props.
2. **Nullable Handling**: Use union types instead of optional flags when data might be absent (e.g. `profilePhoto: ProfilePhoto | null`).
3. **No Magic Numbers**: Extract timeouts, file size constraints, and design thresholds into named constants.
4. **Pure Utilities**: Keep files in `src/utils` pure, testable, and free from side-effects.

---

## 4. DESIGN & STYLING LAWS

### State Management Rules
1. **Immutability Invariant**: Return copies of states on mutations. Never assign fields directly.
2. **Selective Component Subscription**: Select specific store slices in components to prevent unnecessary re-renders:
   ```typescript
   // Correct
   const activeTemplateId = useCVStore((state) => state.activeTemplateId);
   // Incorrect
   const { activeTemplateId } = useCVStore();
   ```
3. **Debounced Operations**: Debounce rapid visual settings sliders (e.g. padding adjustments) before updating the store.

### React Rules (React 19)
1. **Functional Declarations**: Use standard function statements for components, keeping arrow functions restricted to inline handlers:
   ```typescript
   export function ReferencesSection({ cvId }: ReferencesProps) { ... }
   ```
2. **Strict Props Type Declarations**: Declare component props using explicit TypeScript interface structures.

### Next.js Rules
1. **Server-First Execution**: Default to Next.js Server Components. Add `'use client'` only when components handle click events, use hooks, or invoke client-side APIs (canvas, drag-and-drop).
2. **API Route Security**: Protect routes by checking user session headers. Verify that organizational context (`orgId`) matches requested resources.

### Tailwind Rules (v4)
1. **CSS-First Themes**: Define custom fonts, colors, and variables inside `src/app/globals.css` using Tailwind v4 syntax:
   ```css
   @theme {
     --color-primary: #0f172a;
     --color-accent: #3b82f6;
     --font-sans: 'Outfit', sans-serif;
   }
   ```
2. **Dynamic UI Variables**: Integrate tailwind custom properties with layout settings:
   ```html
   <div style={{ padding: `${settings.marginTop}mm` }} className="template-sheet">
   ```

---

## 5. SUBSYSTEM SPECIFICATIONS

### Template Engine Rules
1. **Register Invariant**: All template styles must register inside [templateRegistry.ts](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/src/templates/templateRegistry.ts).
2. **Consistent API**: Each template component (e.g. Executive, Prestige, Horizon) must accept a standard props interface: `data: CVData` and `settings: AppearanceSettings`.
3. **Zero Hardcoded Spacing**: Spacing variables (margins, borders, font weights) must pull values directly from the `AppearanceSettings` context.

### PDF & DOCX Generation Rules
1. **PDF Compilation**: Use `@react-pdf/renderer` for client-side compilation. PDF documents must exactly match the visually visible resume layout in fonts, spacing, and aspect ratios.
2. **Page Boundaries**: Enforce strict CSS pagination rules (`page-break-inside: avoid`) to prevent single text lines from splitting awkwardly across sheets.
3. **DOCX Formatter**: Recreate template styles inside the `docx` builder utilizing nested Table structures, explicit indent margins, and custom shading rules.

### Document Import & Parsing Rules
The parsing flow inside [services/import/](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/src/services/import) follows a strict linear pipeline:
1. **Binary Extraction**: `pdfParser.ts` and `docxParser.ts` read raw binary buffers.
2. **Structure Analysis**: `DocumentStructureAnalyzer.ts` divides text blocks using heading sizes and relative spacing.
3. **Semantic Mapping**: `SmartFieldMapper.ts` uses local dictionary terms to parse values to `CVData` fields.
4. **Data Normalizer**: `DataNormalizer.ts` formats dates and numbers.
5. **Confidence Scorer**: Calculates parsing accuracy to highlight potential issues in the Extraction Report.

---

## 6. USER EXPERIENCE & INTERACTIVE PATTERNS

### Responsive Viewport Rules
1. **Sticky Header & Footer Patterns**: Key actions (such as Import Wizard controls) must remain pinned to the bottom of the viewport using absolute or sticky styling.
2. **Container Scrollbars**: If a modal contents size exceeds the viewport height, apply scroll layouts (`overflow-y: auto`) to the modal body container, keeping footers locked in place.
3. **Form Reflow**: Responsive grids must collapse from side-by-side configurations to single-column blocks on mobile screens.

### Accessibility Rules
1. **Radix Primitives**: Use Radix UI primitives for dialogs, select dropdowns, and switch toggles to preserve focus management.
2. **Keyboard Controllability**: Dialogs must close on `ESC` press; slider properties must respond to Arrow keys.
3. **Color Contrast**: Enforce WCAG AA compliance (minimum 4.5:1 ratio) for all system controls.

---

## 7. QUALITY ASSURANCE & PROVISIONING

### Performance Target Rules
* **LCP**: < 1.5 seconds.
* **INP (Visual Controls Input)**: < 100 milliseconds.
* **Page Load Weight**: Keep bundle sizes under 300kb (Gzipped) using dynamic lazy loading.

### Testing Rules
1. **Unit Testing**: 90%+ test coverage for parsers, schema normalizers, and store logic.
2. **End-to-End Tests**: Playwright integration runs validating key paths: photo upload cropping, import pipeline execution, and billing upgrades.
3. **Visual Regression Target**: Chromatic/Playwright comparison mismatch tolerance must not exceed 2% pixel variance.

### Branch Strategy & Git Workflow
* **Protected Branches**: `main` (production), `dev` (integration).
* **Developer Branches**: `feature/<epic>-<desc>` (e.g. `feature/photo-crop-horizon`).
* **Conventional Commits**: Format commit messages strictly (e.g. `feat(editor):`, `fix(importer):`, `docs(bmad):`).

### Deployment Strategy
* **CI Build Check**: GitHub Actions runs linter checks, TypeScript compiler, and tests on pull requests.
* **Vercel Deployments**: Automate staging previews for non-main branches; production releases build on merge to `main`.
* **Safe Migrations**: Implement database changes using additive SQL rules (no destructive drops/renames in active deployment cycles).

### Future Expansion Strategy
* **AI Enhancements**: Establish rate-limiting counters in Redis and utilize Gemini endpoints for resume auditing.
* **Stripe Hook Gates**: Enforce middleware checks verifying paid subscription membership status flags before permitting premium template compiles.
* **B2B Collaborations**: Plan for workspace databases with workspace memberships, allowing multi-user editing access via access control levels.
