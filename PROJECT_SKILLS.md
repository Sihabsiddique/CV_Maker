# CV Architect - Project Skills Documentation

This document describes how to use the **CV Architect** dedicated engineering skills layer (`.skills/`) for future development, refactoring, and maintenance.

## Active Skills Layer

The `.skills/` directory contains active rules and instructions copied from the `antigravity-awesome-skills` repository. These skills serve as execution checklists for coding assistants working on this codebase.

*   **Architectural & Design**: [architect-review](file:///.skills/architect-review), [architecture-patterns](file:///.skills/architecture-patterns)
*   **Web Framework & Execution**: [nextjs-best-practices](file:///.skills/nextjs-best-practices), [react-best-practices](file:///.skills/react-best-practices), [typescript-expert](file:///.skills/typescript-expert)
*   **Quality Assurance & Debugging**: [bug-hunter](file:///.skills/bug-hunter), [debugging-strategies](file:///.skills/debugging-strategies), [testing-patterns](file:///.skills/testing-patterns), [production-code-audit](file:///.skills/production-code-audit)
*   **Features & Formatting**: [file-uploads](file:///.skills/file-uploads), [pdf-official](file:///.skills/pdf-official), [docx-official](file:///.skills/docx-official), [pdf-conversion-router](file:///.skills/pdf-conversion-router), [zod-validation-expert](file:///.skills/zod-validation-expert)
*   **Deployment & Operations**: [vercel-deployment](file:///.skills/vercel-deployment), [security-audit](file:///.skills/security-audit)

---

## Recommended Usage Playbooks

When performing tasks in the repository, load and execute the appropriate skill instruction files (`.skills/<folder>/SKILL.md`) to guide your changes.

### Playbook 1: Fixing Hydration or Render Issues
1. Load [nextjs-best-practices](file:///.skills/nextjs-best-practices/SKILL.md) and [react-best-practices](file:///.skills/react-best-practices/SKILL.md).
2. Trace components for top-level browser-only global window calls.
3. Replace with `useEffect` initialization or Next.js `dynamic(..., { ssr: false })` imports.

### Playbook 2: Modifying Form Fields or Stores
1. Load [zod-validation-expert](file:///.skills/zod-validation-expert/SKILL.md) and [react-best-practices](file:///.skills/react-best-practices/SKILL.md).
2. Review the `cv.types.ts` schemas.
3. Apply changes in the corresponding Zod validation schema.
4. Update Zustand state using functional state merges to avoid stale values.
5. In React Hook Form components, use the `watch` callback subscription structure rather than top-level `watch()` to avoid infinite render triggers.

### Playbook 3: Adding Heuristic Parsers
1. Load [pdf-conversion-router](file:///.skills/pdf-conversion-router/SKILL.md) and [typescript-expert](file:///.skills/typescript-expert/SKILL.md).
2. Write test cases matching the unstructured format.
3. Update the matching heuristics inside `cvParser.ts`.
4. Ensure types are strictly checked and empty fields default to empty arrays or empty strings rather than `undefined`.

---

## Future Skills

The following skills are recommended for integration when the project grows and expands its features:

1.  **custom-templates-rendering** (For customizable theme engines and resume styling)
2.  **tailwind-theme-optimizer** (For user-customized colors, HSL profiles, and dark-mode optimization)
3.  **e2e-playwright-testing** (For automated testing of PDF generation and file uploads in real browsers)
4.  **performance-profiling-nextjs** (For analyzing Vercel analytics and optimizing package sizes)
