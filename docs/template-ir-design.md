# Template IR Design — Single Source of Truth for Preview / PDF / DOCX

**Status:** Proposal for review. No code written. Supersedes nothing until approved.
**Scope:** Design of the renderer-agnostic document model (IR) and adapter layer that lets one template definition drive HTML preview, PDF export, and DOCX export. Pilot target: `executive`.

---

## 1. Problem this solves

Each of the 5 templates currently hand-writes its layout **three times** — once as an HTML React component, once as a `@react-pdf/renderer` component, once as `docx` builder code. Nothing structurally guarantees the three agree. This is the standing violation of the project's synchronization goal (project rule 10: Preview, PDF, and DOCX must render from the same definition).

Two secondary problems compound it:

- **Two parallel token systems.** `src/styles/resumeTheme.ts` (`getResumeTheme`) emits unit-bearing strings; `src/utils/design-tokens.ts` emits raw numbers. HTML templates + 3 PDFs read the first; `ModernPDF` and `CorporatePDF` read the second. The numeric values coincide *today* but are maintained in two files — silent drift waiting to happen.
- **No test harness exists.** Despite docs claiming "90% coverage" and "Playwright E2E," the repo has zero test config and zero test files outside `node_modules`. There is currently **no** automated guard against visual drift.

## 2. Why not "one component for all three renderers"

`react-dom`, `@react-pdf/renderer`, and `docx` are three incompatible render targets:

- HTML preview renders real DOM (`<div>`, CSS, Tailwind, `next/image`).
- PDF uses `@react-pdf` primitives (`<Page> <View> <Text>`) with a CSS subset (flexbox only, pt units, no `grid`, limited fonts).
- DOCX is an imperative object tree (`Document → Section → Paragraph → TextRun`, EMU/twip units, table-based columns).

A single JSX tree cannot emit all three. The tractable design is a template that emits a **neutral description of the document** (the IR), plus one adapter per renderer that knows how to draw each IR node in its target. The template contains **zero** renderer-specific code; every `@react-pdf` / `docx` / DOM detail lives in an adapter. That is the literal statement of the target architecture.

## 3. Architecture

```
ResumeData + AppearanceSettings
        │
        ▼
   getResumeTheme(settings, templateId)  ── ONE token layer (design-tokens folded in)
        │           → ResumeTheme (units + numbers)
        ▼
  <templateId>Layout(data, theme): ResumeDocumentModel   ← THE single definition per template
        │   pure function, no JSX, no @react-pdf, no docx
        │
        ├────────────────┬─────────────────────┐
        ▼                ▼                     ▼
  PreviewAdapter     PdfAdapter            DocxAdapter
  IR → HTML/DOM      IR → @react-pdf       IR → docx.Document
  (React component)  (React component)     (returns Document)
```

Registry wiring becomes, per template:

```ts
executive: {
  metadata: executiveMetadata,
  Template:    (props) => <PreviewAdapter model={executiveLayout(props.data, theme(props))} />,
  PDFTemplate: (props) => <PdfAdapter     model={executiveLayout(props.data, theme(props))} />,
  generateDocx: (data, settings) => docxAdapter(executiveLayout(data, theme({data,settings}))),
}
```

All three consume the **same** `executiveLayout(...)` output. Change the layout once → three renderers update by construction.

## 4. The IR: `ResumeDocumentModel`

Design principles:
- **Descriptive, not presentational-by-renderer.** Nodes say "this is a section heading with a divider," not "border-bottom: 1pt." Concrete measurements come from `ResumeTheme` and are attached as semantic style intents, not raw CSS.
- **Closed union of node types.** A finite, discriminated union so each adapter has an exhaustive `switch` (compiler enforces every adapter handles every node — a structural guard replacing the missing test harness).
- **Covers every `ResumeData` section:** personalInfo (incl. optional bio fields), summary, skills, experience, education, languages, extracurricular, certifications, auditEngagements, keyAchievements, training, references, publications, researchProjects, awards, profilePhoto.

### 4.1 Top level

```ts
export interface ResumeDocumentModel {
  /** Page-level geometry + defaults, resolved from ResumeTheme. */
  page: PageStyle;
  /** Header band (name, contact, optional photo, layout intent). */
  header: HeaderNode;
  /** Ordered content sections. Order IS the template's section order. */
  sections: SectionNode[];
}

export interface PageStyle {
  paddingTop: string; paddingBottom: string; paddingLeft: string; paddingRight: string;
  fontFamily: FontRef;          // resolved per-renderer by adapter (see 4.4)
  bodyFontSize: string;         // '13pt'
  bodyColor: string;
  lineHeight: number;
}
```

### 4.2 Header

```ts
export type HeaderAlignment = 'centered' | 'left' | 'split'; // maps to headerLayout intent

export interface HeaderNode {
  alignment: HeaderAlignment;
  name: TextNode;
  contactLines: InlineNode[][];   // each inner array is one line of inline runs / separators
  photo: PhotoNode | null;        // present only if data.profilePhoto && template supports it
  rules: DividerNode[];           // executive draws rules above+below contact; others may not
}
```

### 4.3 Sections and blocks

```ts
export interface SectionNode {
  key: TemplateSection;           // reuse existing union from template.types.ts
  title: string;                  // e.g. 'Professional Experience'
  heading: HeadingStyle;          // underline? uppercase? divider style?
  blocks: BlockNode[];
  keepTogether?: boolean;         // maps to @react-pdf wrap={false}; advisory for others
}

export type BlockNode =
  | ParagraphNode      // summary, justified text
  | BulletListNode     // responsibilities / achievements / certs
  | EntryNode          // experience/education/training row: title + right-aligned meta + sub + bullets
  | KeyValueGridNode   // personal-info grid ("Date of Birth : ...")
  | InlineListNode     // languages ("English (Fluent) • Bangla (Native)")
  | TwoColumnNode      // references grid
  | DividerNode;

export interface ParagraphNode { type: 'paragraph'; runs: InlineNode[]; align?: 'left'|'justify'; }
export interface BulletListNode { type: 'bulletList'; items: InlineNode[][]; }
export interface EntryNode {
  type: 'entry';
  primary: InlineNode[];          // job title (bold)
  meta?: InlineNode[];            // right-aligned dates
  secondary?: InlineNode[];       // company, location (italic)
  bullets?: InlineNode[][];       // responsibilities/achievements
}
export interface KeyValueGridNode { type: 'kvGrid'; rows: { label: string; value: string }[]; labelColWidth: string; }
export interface InlineListNode { type: 'inlineList'; items: InlineNode[][]; separator: string; }
export interface TwoColumnNode { type: 'twoColumn'; cells: BlockNode[][]; }
export interface DividerNode { type: 'divider'; thickness: string; color: string; opacity: number; widthPercent: string; align?: 'center'|'full'; }
```

### 4.4 Inline runs (the leaf level)

```ts
export type InlineNode = TextNode | SeparatorNode;

export interface TextNode {
  type: 'text';
  text: string;
  weight?: 'normal' | 'bold';
  style?: 'normal' | 'italic';
  color?: string;
  size?: string;                  // '13pt'; defaults to body
  transform?: 'none' | 'uppercase';
}
export interface SeparatorNode { type: 'sep'; glyph: '|' | '•' | '-'; } // rendered literally in all 3

export interface PhotoNode { type: 'photo'; src: string; size: number; } // px; adapter converts units

/** Font is expressed semantically; adapters resolve to their font system. */
export interface FontRef { family: string; }  // e.g. 'Calibri, sans-serif'
```

**Font handling is the one genuinely renderer-specific concern**, so it stays as intent in the IR (`FontRef` = the CSS family string) and each adapter resolves it:
- PreviewAdapter → uses the CSS string directly.
- PdfAdapter → `getPDFFontFamily()` maps to Helvetica/Times/Courier; bold/italic pick the variant font.
- DocxAdapter → uses the family name; bold/italic are boolean flags on the run.

This is exactly the mapping that already lives in `design-tokens.ts` — the adapters become its only callers.

## 5. Adapters

Each adapter is a total function over the node union. Shape:

```ts
// preview
export function PreviewAdapter({ model }: { model: ResumeDocumentModel }): JSX.Element
// pdf  (returns a @react-pdf Document)
export function PdfAdapter({ model }: { model: ResumeDocumentModel }): JSX.Element
// docx
export function docxAdapter(model: ResumeDocumentModel): Document
```

Because `BlockNode`/`InlineNode` are closed unions, each adapter's `switch` must be exhaustive — TypeScript's `never` check flags any node type an adapter forgot. This is the structural stand-in for the absent visual-regression suite: adding a node type won't compile until all three adapters handle it.

**Known adapter-level asymmetries to resolve during the pilot** (flagged, not hand-waved):
- **Two-column layouts.** HTML uses CSS grid; `@react-pdf` uses flexbox `View`s; `docx` uses borderless tables. `TwoColumnNode` exists so the template stays neutral; each adapter implements columns in its native idiom.
- **`keepTogether`.** Real in `@react-pdf` (`wrap={false}`), advisory/no-op in HTML, maps to `keepLines`/`keepNext` in docx.
- **Justified text & bullets.** Supported in all three but via different props; adapter-local.
- **Photo units.** px in IR; PdfAdapter → pt, DocxAdapter → EMU via `ImageRun` transformation.

If any executive layout feature cannot round-trip through the IR to all three adapters faithfully, that is the signal to adjust the IR **before** M3 — the whole reason the pilot is one template.

## 6. Token unification (prerequisite, independently shippable)

Before the IR, fold `design-tokens.ts` spacing/typography into `resumeTheme.ts` so there is one token function. `ModernPDF`/`CorporatePDF` switch from `getTypographyTokens`/`getCorporateSpacingTokens` to `getResumeTheme`. The font-mapping helpers (`getPDFFontFamily` etc.) stay — they become adapter internals. Target end state: `resumeTheme.ts` is the only source of measurements; `design-tokens.ts` holds only the PDF font-family map.

This step has **zero intended visual change** and can ship on its own, decoupled from the IR risk.

## 7. Proposed milestones (pilot = executive only)

| Step | Deliverable | Verification gate |
|---|---|---|
| M2.0 | Establish the regression gate (see §8) | Reference output captured for all 5 templates |
| M2.1 | Token unification (§6) | tsc + lint + build; visual match on all 5 |
| M2.2 | `ResumeDocumentModel` types (this doc, as code) | tsc; no runtime wiring yet |
| M2.3 | `executiveLayout` + 3 adapters + executive registry wired through IR | Executive Preview/PDF/DOCX match M2.0 baseline |
| M2.4 | Delete executive's dead per-renderer files | tsc + lint + build |
| M3 | Migrate modern, corporate, government, modern-research one at a time | Per-template gate against M2.0 |
| M4 | Remove residual per-renderer layout code + redundant token fns | Full gate |

Hard stop after M2.4 for re-approval before M3.

## 8. Testing / regression strategy (harness is MISSING)

There is no test harness today. Recommended, in priority order:

1. **IR unit tests (fast, high value):** assert `executiveLayout(sampleData, theme)` produces the expected `ResumeDocumentModel` (section order, node types, content). Pure function → trivial to test. Requires adding Vitest (aligns with the docs' stated intent).
2. **Adapter exhaustiveness:** guaranteed by the compiler via the `never` check; no runtime test needed.
3. **Visual reference (PDF/HTML):** a Playwright screenshot of the preview + a rendered-PDF snapshot per template, compared at each gate. This is net-new infra.
4. **DOCX:** no pixel diff feasible; manual open-in-Word check per gate, plus a unit test asserting the `docx` object tree shape.

**Open decision:** whether to stand up Vitest + Playwright now (proper gate, more setup) or proceed on manual reference diffs for the pilot and add automation before M3. I recommend at minimum adding Vitest for the IR unit tests in M2.2, since the IR is pure and cheap to test — that alone converts "hope it matches" into "prove the layout is what we intend."

## 9. Risks

| Risk | Severity | Mitigation |
|---|---|---|
| IR can't faithfully express a layout across all 3 renderers | High | Executive pilot before any M3 commitment; adjust IR while cost is one template |
| No visual-regression harness → drift undetected | High | §8; add IR unit tests in M2.2; reference diffs at every gate |
| Token unification silently shifts a value | Medium | M2.1 standalone + verified on all 5 templates independently of IR |
| Two-column / photo / pagination asymmetries | Medium | Explicit IR nodes (§5); adapter-local implementations; validated in pilot |
| DOCX correctness (no pixel diff) | Medium | Object-tree unit test + manual Word check |
| Scope creep pilot → all templates | Medium | Hard stop after M2.4; re-approve for M3 |

## 10. What I need decided

1. **Milestone entry point:** start at M2.1 (token unification, shippable) or approve the full executive pilot M2.0–M2.4?
2. **Harness:** add Vitest now for IR unit tests? Stand up Playwright visual snapshots now, or defer to before M3 and use manual reference diffs for the pilot?
3. **IR shape:** any changes to the node union in §4 before it becomes code?
