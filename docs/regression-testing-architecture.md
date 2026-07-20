# Regression Testing Architecture — CV Architect

**Status:** Design only. No tooling installed, no config written, no `package.json` change. This document defines the *target* testing architecture that the recommended stack (Vitest + Testing Library + jsdom, in-process PDF/DOCX assertions, GitHub Actions) will populate incrementally across M2–M4.

**Guiding principle.** The product is a deterministic pipeline: `ResumeData + AppearanceSettings → Preview (HTML) / PDF / DOCX`. The single business risk this architecture exists to eliminate is **renderer drift** — the three outputs diverging. Every layer below is justified by how directly it detects that drift, cheapest detector first.

---

## 1. Folder structure

Tests live in a top-level `tests/` tree, mirroring `src/` by concern rather than co-locating. Rationale: the regression suite is a cross-cutting asset (it spans templates × 3 renderers × fixtures), co-location would scatter the golden references and make the "one fixture, three renderers" strategy hard to see.

```
cvforge/
├── src/                              # production code (untouched by this design)
└── tests/
    ├── unit/                         # pure functions, no DOM, no renderer
    │   ├── theme/                    # getResumeTheme, token unification
    │   ├── import/                   # services/import/* (parsers, normalizer, scorer, mapper)
    │   └── utils/                    # date utils, helpers, design-tokens font map
    │
    ├── integration/                  # multi-unit flows that stop short of a full render
    │   ├── import-pipeline/          # raw file → DocumentStructureAnalyzer → SmartFieldMapper → ResumeData
    │   └── store/                    # cvStore actions → derived state (SSOT invariants)
    │
    ├── adapters/                     # IR → each renderer (introduced in M2.3)
    │   ├── preview/                  # ResumeDocumentModel → DOM (Testing Library)
    │   ├── pdf/                      # ResumeDocumentModel → @react-pdf tree/buffer
    │   └── docx/                     # ResumeDocumentModel → docx Document tree
    │
    ├── templates/                    # layout builders: buildLayout(data, theme) → IR
    │   ├── executive/                # one folder per registered template
    │   ├── modern/
    │   ├── corporate/
    │   ├── government/
    │   └── modern-research/
    │
    ├── import/                       # end-to-end import correctness (real sample docs in fixtures)
    │
    ├── export/                       # end-to-end export integrity (rule-10 gate)
    │   ├── pdf/                       # renderToBuffer structure/text assertions
    │   └── docx/                      # document object-tree assertions
    │
    ├── regression/                   # cross-renderer consistency + visual (the drift detector)
    │   ├── consistency/              # same IR → assert Preview/PDF/DOCX agree on structure
    │   └── visual/                   # Playwright screenshots (Tier 3, M3-gated)
    │
    ├── fixtures/                     # reusable inputs — see §3
    │   ├── resume-data/             # ResumeData scenarios (typed builders + frozen JSON)
    │   ├── appearance/              # AppearanceSettings scenarios (default, compact, …)
    │   └── documents/              # real .pdf/.docx samples for import tests (binary)
    │
    ├── snapshots/                    # committed golden references — see §4, §5
    │   ├── html/                    # serialized DOM per template×fixture
    │   ├── pdf/                      # text/structure references per template×fixture
    │   └── docx/                     # object-tree references per template×fixture
    │
    └── utilities/                    # test-only helpers (NOT production utils)
        ├── builders.ts               # makeResumeData(overrides), makeAppearance(overrides)
        ├── renderIR.ts               # shared harness: data → IR → all three adapters
        ├── docxTree.ts               # normalize a docx Document into an assertable plain tree
        ├── pdfText.ts                # extract ordered text runs from a rendered PDF buffer
        └── matchers.ts               # custom matchers (toMatchDocxTree, toContainOrderedText)
```

**Why these nine areas map cleanly to the codebase:**
- `unit` / `integration` — the pure core and its compositions.
- `adapters` / `templates` — the exact M2 architecture split (template builds IR; adapters render it). Testing them separately is what makes the IR pilot verifiable.
- `import` / `export` — the two I/O boundaries; each is a rule-10 half.
- `regression` — the only layer whose job is *cross-renderer* agreement.
- `fixtures` / `snapshots` / `utilities` — shared infrastructure the other layers consume.

---

## 2. Naming conventions

| Artifact | Convention | Example |
|---|---|---|
| Test file | `<subject>.test.ts(x)` | `getResumeTheme.test.ts`, `ExecutiveLayout.test.ts` |
| Adapter test | `<Renderer>Adapter.test.ts` | `PdfAdapter.test.ts` |
| Integration test | `<flow>.integration.test.ts` | `import-pipeline.integration.test.ts` |
| Visual test | `<surface>.visual.test.ts` | `cv-preview.visual.test.ts` |
| Fixture builder | `make<Type>` returning a full valid object | `makeResumeData`, `makeAppearance` |
| Fixture scenario | kebab-case describing the scenario | `full-executive`, `minimal`, `empty-optionals`, `overflow-multipage` |
| Golden reference | `<template>.<fixture>.<renderer>.<ext>` | `executive.full.html.txt`, `executive.minimal.docx.json` |
| `describe` block | production symbol under test | `describe('getResumeTheme', …)` |
| `it` block | behavior, present tense, no "should" | `it('applies executive spacing profile for executive id')` |

**Rules:**
- Test file name always matches the production symbol it targets (1:1 discoverability).
- No "should" in test names — describe the asserted fact.
- Fixture scenario names are shared vocabulary across every layer (the `minimal` fixture is the same concept in unit, export, and visual tests).

---

## 3. Test data strategy — reusable `ResumeData` fixtures

**Problem being solved:** `ResumeData` is large (15+ section arrays) and every renderer consumes the same shape. Hand-writing inputs per test guarantees divergence and brittleness. Fixtures must be *one definition, reused everywhere*, exactly mirroring the SSOT principle of the production store.

**Two-layer design:**

1. **Typed builders (`tests/utilities/builders.ts`)** — the primary tool.
   - `makeResumeData(overrides?: DeepPartial<ResumeData>): ResumeData` returns a complete, schema-valid object; tests override only the fields they exercise.
   - `makeAppearance(overrides?: Partial<AppearanceSettings>): AppearanceSettings` likewise.
   - Builders derive their base from the production `initialResumeData` shape so a new required field breaks the builder at compile time — the builder is the canary for schema changes.
   - Overrides keep tests readable: a bullet-overflow test says `makeResumeData({ experience: manyRoles(12) })`, not 200 lines of JSON.

2. **Frozen scenario fixtures (`tests/fixtures/resume-data/*`)** — named, stable, shared datasets built *from* the builders and exported as constants:

   | Scenario | Purpose |
   |---|---|
   | `full` | every section populated; the primary golden-reference input |
   | `minimal` | only required fields; verifies empty sections are omitted, not rendered blank |
   | `empty-optionals` | optional fields explicitly empty/`null` (photo null, no linkedin) |
   | `overflow-multipage` | long content forcing PDF page breaks; guards pagination/`keepTogether` |
   | `special-characters` | unicode, ampersands, RTL-ish, HTML-unsafe chars; guards escaping in all 3 renderers |
   | `photo` | populated `profilePhoto`; guards the photo node across renderers |

**Rules:**
- Fixtures are **immutable** (`Object.freeze` / `as const`); a test that mutates a fixture is a bug (would leak across the shared suite).
- All fixtures validate against `cvSchema.ts` in a meta-test — fixtures can never drift from the production contract.
- `AppearanceSettings` fixtures cover the preset space (`default`, `compact`, `professional`, `government`, `modern`) so token-driven layout differences are exercised, not just content.
- **Never** use production sample data (`sampleResumeData.ts`, `defaultResumeData.ts`) directly as a fixture — reference it through a builder so tests don't break when marketing copy in the sample changes.

---

## 4. Snapshot strategy

Snapshots are per-renderer because the three outputs are structurally incomparable at the byte level. The unifying idea: **snapshot the most abstract representation that still catches drift**, never raw bytes.

### HTML (Preview)
- **What:** serialized DOM of the rendered template (Testing Library `container.innerHTML`, normalized).
- **How:** inline snapshots for small assertions; committed reference files (`snapshots/html/`) for full-template output.
- **Normalization:** strip React-generated keys, collapse whitespace, sort style declarations so semantically-equal output doesn't false-positive.
- **Catches:** section order, content presence, heading text, structural regressions.

### PDF
- **What:** *not* pixels. Extract the ordered text runs + structural markers from `@react-pdf`'s `renderToBuffer` output and snapshot **that**.
- **How:** `tests/utilities/pdfText.ts` turns a PDF buffer into an ordered list of `{ text, approxStyle }`. Snapshot the list.
- **Why not pixel diff:** pixel snapshots of PDFs are brittle (font hinting, platform rendering) and expensive; text+order catches the drift that matters (missing section, wrong order, dropped field) deterministically.
- **Pixel-level** fidelity is deferred to §Visual (Playwright on the preview surface), not the PDF binary.

### DOCX
- **What:** the `docx` `Document` object tree, normalized to a plain JSON structure (paragraphs, runs, styles, tables) via `tests/utilities/docxTree.ts`, snapshotted as JSON.
- **Why:** DOCX has no visual diff path in-process; the object tree is the assertable truth. Assert headings exist, section order, run bold/italic/color, table structure for two-column layouts.
- **Manual gate:** one human "open in Word" check per template at each milestone gate — documented, not automated (no reliable headless Word renderer).

**Cross-cutting rule:** every snapshot is keyed `template × fixture × renderer`. Updating a snapshot is a reviewed diff, never an unexamined `--update`.

---

## 5. Golden reference strategy

"Golden references" are the committed, human-approved expected outputs that turn snapshots into a regression gate.

- **Location:** `tests/snapshots/` (per §1), committed to git.
- **Provenance:** a golden is only blessed after a human has visually verified the corresponding output (preview in browser, PDF opened, DOCX opened in Word). The M2.0 baseline capture *is* the first golden set.
- **Granularity:** one golden per `template × fixture × renderer`. The `full` fixture is the primary golden; `minimal`/`overflow` guard edge behavior.
- **Update discipline:**
  - A golden changes **only** via an intentional PR whose description states *why* the output changed.
  - Reviewers diff the golden alongside the code — an unexplained golden diff blocks merge.
  - No blanket "update all snapshots" in CI, ever. CI only *compares*; it never writes goldens.
- **Drift semantics:** a failing golden comparison during M2–M4 means "you changed a rendered output" — which is exactly the event that must be human-confirmed before it ships. This is the structural enforcement of rule 10.

---

## 6. Coverage strategy

Coverage is targeted by *risk*, not a global percentage. A blanket "90%" (as the old docs claimed) would waste effort on trivial code and give false confidence.

### Must be tested (high value)
- **Pure logic:** `getResumeTheme` (token output per template id + preset), `design-tokens` font mapping, all date/format utilities.
- **Import pipeline:** `DocumentStructureAnalyzer`, `SmartFieldMapper`, `DataNormalizer`, `ConfidenceScorer` — parsing untrusted external files is the highest-defect-density surface.
- **IR layout builders:** `buildLayout(data, theme)` per template — the single definition; its output *is* the contract all renderers depend on. Highest value-per-test in the codebase.
- **Adapters:** exhaustiveness (compiler-enforced via `never`) + one behavioral test per node type per renderer.
- **Export integrity:** PDF text/order + DOCX object tree per template.
- **Cross-renderer consistency:** the same IR yields the same section order and content set across all three adapters.
- **Schema/fixture conformance:** every fixture validates against `cvSchema.ts`.

### Should be tested (medium)
- Store actions and SSOT invariants (no duplicate state, immutable updates).
- Preset application and appearance-driven layout differences.

### Never be tested (low value / anti-tests)
- **Third-party internals:** `@react-pdf/renderer`, `docx`, `mammoth` rendering correctness — trust the library; test *our* input to it, not its output fidelity.
- **Framework behavior:** Next.js routing, React re-render mechanics.
- **Exact pixel positions in PDF/DOCX** — brittle, platform-dependent; covered by structure + one manual visual check.
- **Styling constants for their own sake** (asserting a hardcoded color equals itself) — tests the test, not behavior.
- **Type-only guarantees** already enforced by `tsc` — don't write runtime tests for what the compiler proves.
- **Trivial getters / pass-through props.**

**Metric:** track coverage on `src/services/import/`, `src/styles/`, `src/templates/*/layout`, and the adapters specifically. Ignore coverage on UI-glue components and generated/registry boilerplate.

---

## 7. CI strategy (workflow described, no YAML)

A single GitHub Actions workflow, triggered on pull requests to `main` and on pushes to `main`.

**Stages, in order (fail-fast — cheapest gate first):**
1. **Setup** — checkout, install pinned dependencies from lockfile (clean install, no mutation).
2. **Lint** — `eslint`. Fastest, catches style/quality; fail stops the run.
3. **Typecheck** — `tsc --noEmit`. The existing strongest guarantee; must pass before spending time on tests.
4. **Unit + integration tests** — Vitest run over `tests/unit`, `tests/integration`, `tests/templates`, `tests/adapters`, `tests/export`. No browser needed; fast.
5. **Regression/consistency** — cross-renderer structure comparison + golden snapshot comparison (compare only, never update).
6. **Build** — `next build`. Last because it's the slowest; a broken build with passing tests is rare.
7. **Visual (M3+, separate/optional job)** — Playwright screenshots against committed baselines. Isolated so browser flakiness/runtime doesn't block the core gate; runs in parallel or as a required-but-retryable job.

**Policies:**
- All of stages 2–6 are **required status checks** to merge — this makes rule 11 structural rather than a manual habit.
- CI **never writes golden snapshots**; a golden update must arrive in the PR's committed diff.
- Coverage reported as an artifact/comment, thresholds enforced only on the high-value directories (§6), not globally.
- Cache dependencies and Playwright browsers to keep runtime sane.
- Concurrency: cancel superseded runs on the same PR.

---

## 8. Migration strategy — how testing evolves

Tests land **before** the code they protect, cheapest layer first. Each milestone's gate is defined by what testing exists at that point.

### Current (post-M1)
- **Exists:** `tsc`, `eslint`, `next build`. No `tests/` tree.
- **Gate:** manual — run the three commands locally.
- **Action:** none yet (this is a design doc).

### M2 — pilot (executive) + foundation
- **Stand up:** `tests/` skeleton, Vitest + Testing Library + jsdom, builders + core fixtures (`full`, `minimal`), and the **GitHub Actions workflow** (stages 1–6). CI exists from the start of real work.
- **Write, in order:**
  - **M2.1 (token unification):** unit tests for `getResumeTheme` across template ids + presets — *before* folding in `design-tokens`, so the fold is proven behavior-preserving.
  - **M2.2 (IR types):** unit tests for `executiveLayout(data, theme) → IR` (section order, node types, content).
  - **M2.3 (adapters):** adapter exhaustiveness + per-node behavioral tests; executive PDF text/order + DOCX object-tree export tests; capture the **M2.0 golden set** for executive as the regression baseline.
- **Gate:** executive's Preview/PDF/DOCX match golden references; all CI stages green.

### M3 — fan-out to remaining templates
- **Extend:** `buildLayout` + golden references for modern, corporate, government, modern-research — one template at a time, each gated against its own captured golden.
- **Add:** `tests/regression/consistency` cross-renderer tests generalized over all five templates; add `overflow-multipage`, `special-characters`, `photo` fixtures.
- **Introduce (if pixel gate needed):** **Playwright** visual snapshots on `/cv-preview` per template — the separate CI job (stage 7).
- **Gate:** every template's three outputs match golden; consistency suite passes for all five.

### M4 — cleanup + hardening
- **Remove:** tests for deleted per-renderer layout files as that code is retired; delete redundant-token tests once `design-tokens` measurements are gone.
- **Harden:** enforce coverage thresholds on the high-value directories; make the visual job a required check if adopted.
- **End state:** every template is one IR definition, verified by unit + adapter + export + consistency tests, gated in CI, with human-blessed golden references guarding all three renderers against drift.

**Invariant across all milestones:** no refactor of a template lands without a green regression gate for that template's three outputs. That single rule is the entire purpose of this architecture.

---

## Summary

The architecture is a risk-ordered stack: pure-logic unit tests (cheapest, land first) → IR/adapter tests (the M2 pilot's real gate) → in-process PDF/DOCX export assertions (the rule-10 drift detector) → optional Playwright visual regression (deferred to M3) → all enforced by a fail-fast GitHub Actions workflow. Fixtures are one typed-builder definition reused everywhere; golden references are human-blessed and CI-compared-only. Nothing is installed or configured by this document — it is the blueprint the M2–M4 milestones will build against.
