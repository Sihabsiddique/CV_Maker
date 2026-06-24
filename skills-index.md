# CV Architect - Skills Index

This document lists all active engineering skills integrated into the **CV Architect** codebase under `.skills/`.

## Active Skills Catalog

### 1. Architecture Review
*   **Original Folder**: [.skills/architect-review](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/architect-review)
*   **Purpose**: Guidance on software architecture review, decoupling components, and documenting system decisions.
*   **Trigger Conditions**: Designing new modules, refactoring components, or writing architecture decision records.
*   **Project Usage**: Used to structure the modular editor components and export utilities.

### 2. System Design
*   **Original Folder**: [.skills/architecture-patterns](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/architecture-patterns)
*   **Purpose**: Design patterns for enterprise-grade applications, separation of concerns, and clean coding principles.
*   **Trigger Conditions**: Adding key state logic, designing hooks, or structuring data flow between forms and stores.
*   **Project Usage**: Applied in structuring the Zustand store and splitting processing rules.

### 3. Next.js Expert
*   **Original Folder**: [.skills/nextjs-best-practices](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/nextjs-best-practices)
*   **Purpose**: Optimizing Server/Client component rendering, resolving server-side rendering (SSR) compatibility, and build optimizations.
*   **Trigger Conditions**: Working on React 19 / Next.js 16 App Router structures, SSR/hydration mismatches, and dynamic page loads.
*   **Project Usage**: Applied to fix DOMMatrix SSR pre-rendering issues in the import modal.

### 4. React Expert
*   **Original Folder**: [.skills/react-best-practices](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/react-best-practices)
*   **Purpose**: Correct usage of hooks, state synchronization, render cycle optimization, and memoization.
*   **Trigger Conditions**: Creating custom components, setting up forms, or managing local/global states.
*   **Project Usage**: Auditing `useEffect` dependency arrays and form subscription handlers in the resume editor.

### 5. TypeScript Expert
*   **Original Folder**: [.skills/typescript-expert](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/typescript-expert)
*   **Purpose**: Advanced type safety, type guards, interfaces, and prevention of runtime `any` usage.
*   **Trigger Conditions**: Writing utility functions, model types, or data transfer objects (DTOs).
*   **Project Usage**: Ensuring type safety in parsed CV data (`cv.types.ts`) and parser functions.

### 6. Bug Hunter
*   **Original Folder**: [.skills/bug-hunter](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/bug-hunter)
*   **Purpose**: Systematic debugging methods, log trace analysis, and hunting down regressions.
*   **Trigger Conditions**: Debugging error logs, fixing user-reported bugs, or resolving compiler errors.
*   **Project Usage**: Used to find and fix the TDZ callback initialization error in `ImportCVModal.tsx`.

### 7. Root Cause Analysis
*   **Original Folder**: [.skills/debugging-strategies](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/debugging-strategies)
*   **Purpose**: Distinguishing between symptoms and root causes, tracing memory issues, and validating data flow.
*   **Trigger Conditions**: Investigating crashes, runtime errors, or loop-based performance issues.
*   **Project Usage**: Used to trace and resolve the Zustand store/RHF infinite render loop.

### 8. Hydration Debugging
*   **Original Folder**: [.skills/nextjs-best-practices](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/nextjs-best-practices)
*   **Purpose**: Detecting and fixing DOM tree mismatch errors between server pre-renders and client hydration.
*   **Trigger Conditions**: Encountering `Hydration failed because the initial UI does not match` warning or crash.
*   **Project Usage**: Handled using dynamic imports for client-only document-to-text libraries.

### 9. File Upload
*   **Original Folder**: [.skills/file-uploads](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/file-uploads)
*   **Purpose**: Robust client-side file reading, MIME validation, and progress reporting.
*   **Trigger Conditions**: Processing file inputs, styling dropzones, or validating upload constraints.
*   **Project Usage**: Applied in dropzone layout in `ImportCVModal.tsx`.

### 10. Drag & Drop
*   **Original Folder**: [.skills/file-uploads](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/file-uploads)
*   **Purpose**: Native HTML5 and React-based drag-and-drop mechanics, accessibility, and user feedback.
*   **Trigger Conditions**: Implementing file drag-over states or draggable lists.
*   **Project Usage**: Applied in the react-dropzone container within `ImportCVModal.tsx`.

### 11. PDF Generation
*   **Original Folder**: [.skills/pdf-official](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/pdf-official)
*   **Purpose**: Document layout generation, formatting standard guidelines, and exporting PDF documents.
*   **Trigger Conditions**: Creating layout designs, handling page breaks, and exporting CV data to PDF.
*   **Project Usage**: Custom styling and layout rendering with `@react-pdf/renderer` in `pdfExporter.tsx`.

### 12. Document Rendering
*   **Original Folder**: [.skills/docx-official](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/docx-official)
*   **Purpose**: Programmatic generation of DOCX files, paragraph styling, and table construction.
*   **Trigger Conditions**: Exporting structure profiles to Microsoft Word formats.
*   **Project Usage**: Used in the `docxExporter.ts` utility using the `docx` library.

### 13. Parser Design
*   **Original Folder**: [.skills/pdf-conversion-router](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/pdf-conversion-router)
*   **Purpose**: Extracting raw text from documents, chunking content, and applying heuristic mapping rules.
*   **Trigger Conditions**: Parsing unstructured PDFs or DOCX uploads into structured JSON.
*   **Project Usage**: Heuristic mapping engine in `cvParser.ts`.

### 14. Form Validation
*   **Original Folder**: [.skills/zod-validation-expert](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/zod-validation-expert)
*   **Purpose**: Creating schemas, parsing forms, validating data types, and returning contextual errors.
*   **Trigger Conditions**: Setting up form forms, inputs, and validating input payloads.
*   **Project Usage**: Applied in RHF forms using Zod schemas for resume data inputs.

### 15. Regression Testing
*   **Original Folder**: [.skills/testing-patterns](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/testing-patterns)
*   **Purpose**: Designing test suites, verifying input/output contracts, and preventing feature regression.
*   **Trigger Conditions**: Deploying updates, refactoring utilities, or updating mapping logic.
*   **Project Usage**: Used to verify the parsing accuracy of PDF/DOCX files and confirm store hydration.

### 16. Vercel Deployment
*   **Original Folder**: [.skills/vercel-deployment](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/vercel-deployment)
*   **Purpose**: Production build configuration, handling build errors, and environment configuration.
*   **Trigger Conditions**: Running deployment steps, production builds, or auditing logs.
*   **Project Usage**: Applied in standard next.js configuration audits.

### 17. Security Audit
*   **Original Folder**: [.skills/security-audit](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/security-audit)
*   **Purpose**: Preventing script injections, cross-site scripting (XSS) via file content, and safe input handling.
*   **Trigger Conditions**: Parsing user-uploaded files, sanitizing strings, or handling rich text.
*   **Project Usage**: Applied to sanitize text parsed from CV files before updating Zustand state.

### 18. Production Readiness
*   **Original Folder**: [.skills/production-code-audit](file:///c:/Users/admin/Downloads/CV%20maker/cvforge/.skills/production-code-audit)
*   **Purpose**: Codebase cleanups, performance profiling, responsive checking, and pre-launch QA checklists.
*   **Trigger Conditions**: Preparing project for deployment or final handoff.
*   **Project Usage**: Used to audit modal responsiveness and layout overflows across viewports.
