# Coding Standards & Guidelines: CVForge

This document establishes the strict coding standards and quality rules for the CVForge project. **These standards are invariants; AI agents and developers must never violate these standards.**

---

## 1. STRATEGIC INVARIANT
> [!IMPORTANT]
> **AI Strict Compliance Invariant**: AI coding assistants and developers must never propose, write, or merge code that bypasses TypeScript checking (`any`, `@ts-ignore`), bypasses security gates, violates state immutability, or fails visual layout checks. Automated checks in PR gates will fail if these rules are not met.

---

## 2. LANGUAGE RULES

### TypeScript Rules
1. **Absolute Type Safety**: Set `"strict": true` in `tsconfig.json`. All variables, properties, function parameters, and return types must be explicitly declared.
2. **Ban on `any` and bypass comments**: The `any` type is strictly prohibited. Do not use `@ts-ignore`, `@ts-nocheck`, or type assertions (`as any`). If a type is unknown, use `unknown` and perform type narrowing.
3. **Interfaces vs. Types**: 
   * Use `interface` for object models, component props, and database schemas.
   * Use `type` for unions, intersections, utility constructs (e.g. `Pick`, `Omit`), and primitive aliases.
4. **Union Types over Enums**: Define lists of string literal unions instead of standard TypeScript enums for cleaner compiled code:
   ```typescript
   // Approved
   export type TemplateId = 'executive' | 'prestige' | 'horizon';
   ```
5. **Strict Null/Undefined Handling**: Declare variables that can be absent explicitly (e.g. `profilePhoto: ProfilePhoto | null`). Avoid non-null assertions (`!`).

---

## 3. UI LAYOUTS & COMPONENT LAWS

### React Rules (React 19)
1. **Component Declarations**: Use standard named function declarations. Avoid arrow functions for main component definitions:
   ```typescript
   export function SkillsSection({ data }: SkillsProps) { ... }
   ```
2. **No Render Side-Effects**: React components must render deterministically based on their props and state. Avoid triggering state mutations or operations directly in the render path.
3. **Encapsulate UI Logic in Hooks**: Extract complex state management, data mutations, and API calls into custom hooks (e.g. `useAutosave`, `usePhotoCrop`).
4. **Pure Rendering**: Avoid direct reference to global objects (like `window` or `document`) during SSR execution. Encapsulate window/canvas references inside `useEffect` or client-side checks.

### Tailwind Rules (v4)
1. **CSS-First Theme Configurations**: Define custom themes, colors, utility variables, and global fonts inside `src/app/globals.css` using Tailwind v4 syntax:
   ```css
   @theme {
     --color-brand-primary: #0f172a;
     --color-brand-accent: #3b82f6;
     --font-primary: 'Inter', sans-serif;
   }
   ```
2. **Semantic Class Usage**: Prioritize standard semantic layout styles. Avoid long chains of ad-hoc layout overrides.
3. **Visual Contrast Compliance**: Guarantee contrast ratios of at least 4.5:1 (WCAG AA) for all visual text styling utilities.

### Component Boundaries Rules
1. **Atomic Layouts**: Keep components single-purpose and modular. Divide massive screens into reusable sections.
2. **Server vs. Client Boundaries**: Next.js components are server-rendered by default. Add the `'use client'` directive only if the component:
   * Uses React hooks (`useState`, `useEffect`, `useContext`).
   * Imports or subscribes to the Zustand client store (`useCVStore`).
   * Handles user-triggered click, focus, or drop events.
   * Interacts with client-side canvas APIs.

---

## 4. STATE & FILE INVARIANTS

### State Management Rules
1. **Immutability Invariant**: Never mutate the store state directly. Always return copies of states on mutations:
   ```typescript
   updateCVData: (data) => set((state) => ({
     cvData: { ...state.cvData, ...data }
   }))
   ```
2. **Subscriber Segregation**: Components must subscribe only to the specific store fields they render:
   ```typescript
   const activeTemplateId = useCVStore((state) => state.activeTemplateId);
   ```
3. **Data Buffering & Debouncing**: Debounce rapid UI inputs (like margin adjustments) before saving updates to database tables.

### Folder Rules & Paths
1. **Path Aliasing**: Always import files using path aliases (`@/...`) mapping to the root `src/` directory. Do not use relative parent paths (`../../`):
   ```typescript
   import { useCVStore } from '@/store/cvStore';
   ```
2. **File Extensions**: Use `.tsx` for components containing JSX tags; use `.ts` for pure functions, helper utilities, and typescript schemas.

### Naming Conventions
* **React Components**: PascalCase (e.g. `ProfilePhotoSection.tsx`).
* **Source/Helper Files**: camelCase or kebab-case (e.g. `docxParser.ts`).
* **Variables & Functions**: camelCase (e.g. `updateAppearanceSettings`).
* **Global Constants**: UPPER_SNAKE_CASE (e.g. `MAX_IMAGE_SIZE_BYTES`).

---

## 5. QUALITY & ACCESSIBILITY LAWS

### Accessibility (a11y)
1. **Semantic Code**: Use HTML5 layout tags (`<header>`, `<main>`, `<section>`, `<nav>`, `<footer>`) instead of generic nested `<div>` wrappers.
2. **Aria Labels**: Interactive elements must include accessible names and ARIA attributes where needed. Buttons containing only icon glyphs must specify `aria-label` values.
3. **Keyboard Navigation Support**: Use Radix UI primitives for dialog modals to preserve standard focus traps, modal closing checks (`ESC` key), and keyboard support.

### Performance Standards
* **Bundle Limits**: Keep initial page load sizes below 300kb (Gzipped) using dynamic lazy loading.
* **Core Web Vitals**: Target LCP < 1.5 seconds, INP < 100 milliseconds, and CLS < 0.05.
* **Canvas Operations**: Process image scaling and cropping operations asynchronously to avoid UI frame drops.

### Security Protocols
1. **Data Sanitization**: Sanitize all text fields using `DOMPurify` before rendering dynamically generated user content to prevent XSS.
2. **Parameterized DB Queries**: Query database rows using the Prisma ORM query builder to eliminate SQL Injection risks.
3. **Route Protections**: Implement authorization checks on serverless APIs to ensure query isolation.

### Documentation Requirements
1. **JSDoc Strings**: Document all shared utilities, store controllers, and components with descriptions of properties and outputs:
   ```typescript
   /**
    * Normalizes raw text parsed values to match schema types.
    * @param data Raw parsed document output.
    * @returns Sanitized CVData payload.
    */
   export function normalizeImportData(data: unknown): CVData { ... }
   ```
2. **No Obvious Comments**: Avoid redundant comments that explain *what* the code does; write clear comments explaining *why* design decisions were made.

---

## 6. WORKFLOW & INTEGRATION GATES

### Testing Rules
* **Unit Testing**: Target > 90% test coverage for document parsers, normalizers, and state update handlers.
* **Visual Regression**: Visual snapshot mismatch tolerance must not exceed 2% pixel variance.

### Git Commit Conventions
Commit messages must adhere to the Conventional Commits specification:
* `feat(templates)`: Add Horizon profile photo cropping component
* `fix(importer)`: Correct responsive viewport overflow in Wizard dialog step 3
* `docs(standards)`: Establish coding guidelines document

### Pull Request & Integration Rules
1. **Pre-commit Checks**: Developers must run `npm run lint` and `npm run build` locally before pushing changes.
2. **Required CI Checks**: Every PR targeting integration branches (`dev` or `main`) must pass:
   * TypeScript compilation check (`tsc`).
   * ESLint rules check.
   * Unit test suites.
   * Playwright E2E visual layout tests.
3. **Code Reviews**: Every pull request must be reviewed and approved by at least one lead maintainer before merging.
