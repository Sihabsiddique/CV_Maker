# M2.1 — Token Unification: Final Implementation Plan

**Status:** Approval document. No code written, no files modified, no installs.
**Milestone:** M2.1 (prerequisite to the IR pilot).
**Goal:** Exactly ONE source of truth for typography, spacing, sizing, colors, and layout tokens.

---

## 0. Executive summary

Two token modules exist:

- **`src/styles/resumeTheme.ts`** → `getResumeTheme(settings, templateId)`; emits **unit-bearing strings** (`'13pt'`, `'25.4mm'`), reads **preset overrides**. Consumed by all HTML templates and the executive / government / modern-research PDFs.
- **`src/utils/design-tokens.ts`** → `getTypographyTokens` / `getColorTokens` / `getPageTokens` / `getBorderTokens` / `getCorporateSpacingTokens` / `getExecutiveSpacingTokens`; emits **raw numbers**, **ignores** preset overrides. Consumed by **only two files**: `ModernPDF.tsx` and `CorporatePDF.tsx`.

**Target end state:** `resumeTheme.ts` is the single source for all measurements/colors/typography. `design-tokens.ts` retains **only** the PDF font-family map (`getPDFFontFamily` + Bold/Italic/BoldItalic), which `resumeTheme.ts` already imports. All six measurement/typography/color/spacing/page/border token *functions* are deleted after the two consumers migrate.

**Net effect on output:** zero change when no design preset override is active (values are numerically identical). When a preset override *is* active, Modern/Corporate PDF output changes to **match** the HTML preview — closing an existing rule-10 drift. This is the one behavior delta and is the crux of the risk report below.

---

## 1. Checklist

- [ ] **Pre-flight:** confirm design-preset feature flag state in `src/config/features.ts` (determines whether the preset-override delta is currently reachable by users).
- [ ] **Pre-flight:** (if approved separately) add characterization unit tests for `getResumeTheme` across all 5 template ids — establishes the behavior-preserving baseline before the fold. *Depends on Vitest, which is not yet installed; see §7.*
- [ ] Capture manual reference output (Preview + PDF + DOCX) for **modern** and **corporate** at default settings AND with one active preset — the two states that matter (see §7).
- [ ] Migrate `CorporatePDF.tsx` from `design-tokens` functions to `getResumeTheme(settings, 'corporate')`.
- [ ] Migrate `ModernPDF.tsx` from `design-tokens` functions to `getResumeTheme(settings, 'modern')`.
- [ ] Delete the six now-unused exports from `design-tokens.ts` (keep the four font helpers).
- [ ] Update `design-tokens.ts` file header comment (it currently claims to be the SSoT for all styling — no longer true).
- [ ] `tsc --noEmit` clean.
- [ ] `eslint` clean.
- [ ] `next build` succeeds.
- [ ] Validate Preview / PDF / DOCX for all 5 templates (see §7) — modern & corporate are the focus; the other three must be byte-identical.
- [ ] Update memory + mark M2.1 complete; commit.

---

## 2. Token mapping table (Old → New)

Consumers pass raw numbers today; `getResumeTheme` returns strings. `@react-pdf/renderer` accepts both bare numbers (interpreted as pt) and `'Npt'` strings — **already proven** because executive/government PDFs render correctly off the string form. Where a numeric value is structurally required, `resumeTheme` exposes `borders.rawThickness`.

### Typography (`getTypographyTokens` → `getResumeTheme().typography`)

| Old token | Old value | New token | New value | Note |
|---|---|---|---|---|
| `typo.fontFamily` | `getPDFFontFamily(...)` | `theme.typography.fontFamily` | same | identical (resumeTheme calls same helper) |
| `typo.fontFamilyBold` | `getPDFFontBold(base)` | `theme.typography.fontFamilyBold` | same | identical |
| `typo.fontFamilyItalic` | `getPDFFontItalic(base)` | `theme.typography.fontFamilyItalic` | same | identical |
| `typo.candidateNameSize` | `13` (number) | `theme.typography.candidateNameSize` | `'13pt'` (string) | unit form change, same magnitude |
| `typo.contactInfoSize` | number | `theme.typography.contactInfoSize` | `'Npt'` | " |
| `typo.sectionHeadingSize` | number | `theme.typography.sectionHeadingSize` | `'Npt'` | " |
| `typo.bodyTextSize` | number | `theme.typography.bodyTextSize` | `'Npt'` | " |
| `typo.experienceDescriptionSize` | number | `theme.typography.experienceDescriptionSize` | `'Npt'` | " |
| `typo.isCandidateNameBold` | `weight>=600` | `theme.typography.isCandidateNameBold` | same | identical |
| `typo.isSectionHeadingBold` | `weight>=600` | `theme.typography.isSectionHeadingBold` | same | identical |

### Colors (`getColorTokens` → `getResumeTheme().colors`)

| Old token | Old value | New token | New value | Note |
|---|---|---|---|---|
| `colors.nameColor` | `settings.nameColor \|\| '#000000'` | `theme.colors.nameColor` | same | identical |
| `colors.headingColor` | `\|\| '#000000'` | `theme.colors.headingColor` | same | identical |
| `colors.bodyColor` | `\|\| '#000000'` | `theme.colors.bodyColor` | same | identical |
| `colors.borderColor` | `\|\| '#000000'` | `theme.colors.borderColor` | same | identical |
| `colors.borderOpacity` (0–100) | *unused by consumers* | — | — | consumers use `border.opacity` instead |

### Spacing (`getCorporateSpacingTokens` → `getResumeTheme().spacing` + `.typography.lineHeight`)

| Old token | Old value | New token | New default | Note |
|---|---|---|---|---|
| `spacing.headerMarginBottom` | `20` | `theme.spacing.headerMarginBottom` | `'20pt'` | ✅ equal (non-exec branch) |
| `spacing.sectionMarginBottom` | `16` | `theme.spacing.sectionMarginBottom` | `sectionGap ?? '16pt'` | ⚠️ **preset-aware** now |
| `spacing.itemBlockMarginBottom` | `12` | `theme.spacing.itemBlockMarginBottom` | `paragraphGap ?? '12pt'` | ⚠️ **preset-aware** |
| `spacing.dividerMarginTop` | `4` | `theme.spacing.dividerMarginTop` | `'4pt'` | ✅ equal |
| `spacing.dividerMarginBottom` | `8` | `theme.spacing.dividerMarginBottom` | `'8pt'` | ✅ equal |
| `spacing.bulletPaddingLeft` | `18` | `theme.spacing.bulletPaddingLeft` | `'18pt'` | ✅ equal |
| `spacing.bulletPointWidth` | `10` | `theme.spacing.bulletPointWidth` | `'10pt'` | ✅ equal |
| `spacing.bulletItemMarginBottom` | `2` | `theme.spacing.bulletItemMarginBottom` | `'2pt'` | ✅ equal |
| `spacing.lineHeight` | `1.5` | `theme.typography.lineHeight` | `lineHeight ?? 1.5` | ⚠️ **preset-aware**; moves namespace |

### Page (`getPageTokens` → `getResumeTheme().page`)

| Old token | Old value | New token | New value | Note |
|---|---|---|---|---|
| `page.paddingTop` | `` `${marginTop\|\|25.4}mm` `` | `theme.page.paddingTop` | same formula | identical |
| `page.paddingBottom` | idem | `theme.page.paddingBottom` | same | identical |
| `page.paddingLeft` | idem | `theme.page.paddingLeft` | same | identical |
| `page.paddingRight` | idem | `theme.page.paddingRight` | same | identical |

### Border (`getBorderTokens` → `getResumeTheme().borders`)

| Old token | Old value | New token | New value | Note |
|---|---|---|---|---|
| `border.thickness` | `settings.borderThickness` (number) | `theme.borders.rawThickness` | number | **use rawThickness** to preserve numeric semantics for `borderBottomWidth` |
| `border.color` | `settings.borderColor` | `theme.colors.borderColor` | string | identical |
| `border.opacity` | `borderOpacity/100` (0–1) | `theme.borders.opacity` | `borderOpacity/100` | identical |
| `border.widthPercent` | `` `${borderWidthPercent}%` `` | `theme.borders.widthPercent` | same | identical |

### Deleted after migration (no remaining consumers)

| Symbol | Reason |
|---|---|
| `getTypographyTokens`, `TypographyTokens` | folded into resumeTheme |
| `getColorTokens`, `ColorTokens` | folded |
| `getPageTokens`, `PageTokens` | folded |
| `getBorderTokens`, `BorderTokens` | folded |
| `getCorporateSpacingTokens`, `SpacingTokens` | folded |
| `getExecutiveSpacingTokens` | **already dead** (no consumer; executive PDF uses resumeTheme) |

### Retained in `design-tokens.ts`

| Symbol | Reason |
|---|---|
| `getPDFFontFamily`, `getPDFFontBold`, `getPDFFontItalic`, `getPDFFontBoldItalic`, `PDF_FONT_FAMILY_MAP` | imported by `resumeTheme.ts`; become the font-resolution internals for the future adapters |

---

## 3. Affected file list

| File | Change | Classification |
|---|---|---|
| `src/templates/corporate/CorporatePDF.tsx` | swap 5 token calls → 1 `getResumeTheme('corporate')`; remap style refs per §2 | **Medium** |
| `src/templates/modern/ModernPDF.tsx` | swap 5 token calls → 1 `getResumeTheme('modern')`; remap style refs per §2 | **Medium** |
| `src/utils/design-tokens.ts` | delete 6 measurement/typography/color functions + interfaces; keep font helpers; fix header comment | **Safe** |
| `src/styles/resumeTheme.ts` | none functionally; possibly a clarifying comment | **Safe** |

**Not modified:** all HTML templates, executive/government/modern-research PDFs, all DOCX generators, the registry, the store. They already read `resumeTheme` or are independent.

---

## 4. Dependency graph

**Before:**
```
                         getPDFFontFamily/Bold/Italic/BoldItalic  (design-tokens.ts)
                                   ▲                    ▲
        ┌──────────────────────────┘                    │
   resumeTheme.ts                                   design-tokens.ts
        ▲  ▲  ▲  ▲                                   (typo/color/page/
        │  │  │  └───────── executive/gov/mr PDFs      border/spacing fns)
        │  │  └──────────── all HTML templates             ▲     ▲
        │  └───────── (theme string tokens)                │     │
        │                                          ModernPDF   CorporatePDF   ◄── SECOND source
        └──────────────────────────────────────────────────────────────
```

**After:**
```
                         getPDFFontFamily/Bold/Italic/BoldItalic  (design-tokens.ts — font map ONLY)
                                   ▲
   resumeTheme.ts ─────────────────┘   ◄── SINGLE source of measurements/colors/typography
        ▲  ▲  ▲  ▲  ▲  ▲
        │  │  │  │  │  └── CorporatePDF
        │  │  │  │  └───── ModernPDF
        │  │  │  └──────── executive/gov/mr PDFs
        │  │  └─────────── all HTML templates
        │  └────────────── (unchanged consumers)
        └───────────────── DOCX generators (independent; own half-pt math — out of scope)
```

Note: DOCX generators compute their own half-point sizes directly from `settings` and are **not** part of this fold (their unit system is docx-specific). They remain correct because they read the same `settings`. Unifying DOCX onto the IR is M3/M4 work, not M2.1.

---

## 5. Implementation order

1. **Pre-flight** — read `src/config/features.ts`; confirm whether presets are user-reachable (scopes the blast radius of the preset-aware delta).
2. **Capture references** — Preview+PDF+DOCX for modern & corporate, at default AND one active preset. This is the diff target.
3. **Migrate `CorporatePDF.tsx`** first (simpler header, no photo). Verify in isolation.
4. **Migrate `ModernPDF.tsx`** (has photo/two-column header). Verify.
5. **Delete dead exports** from `design-tokens.ts` once tsc confirms zero consumers remain.
6. **Full gate** — tsc → lint → build.
7. **Validate** per §7; commit only when green.

Rationale: migrate consumers *before* deleting producers, so at every intermediate step the build is green (no window where a deleted function is still referenced).

---

## 6. Rollback strategy

- **Granularity:** single self-contained commit (`refactor(tokens): unify on resumeTheme as single token source`). Rollback = `git revert <sha>`; no data/schema/migration state involved, so revert is complete and safe.
- **Intermediate safety:** because producers are deleted only after consumers migrate (§5), every commit-eligible state compiles. If step 4 fails validation, revert only the two consumer files; `design-tokens.ts` deletions haven't happened yet.
- **Behavioral rollback trigger:** if the preset-aware delta (§8) is judged undesirable rather than a fix, the fold still stands — we'd instead decide preset policy in `resumeTheme`, not resurrect `design-tokens`. Reverting the commit restores exact prior behavior as a fallback.
- **No external state:** nothing installed, no config, no CI change in this milestone → rollback is purely source-level.

---

## 7. Validation steps (Preview + PDF + DOCX mandatory)

Since no automated harness exists yet (per the prior audit), M2.1 uses **manual reference diffing**, with optional Vitest characterization tests if you approve installing it first.

**Per-renderer, for all 5 templates:**

- **Preview (HTML):** load `/cv-preview`, switch through all 5 templates at default settings — must be pixel-identical to pre-change (HTML templates are untouched; this is a regression guard, not an expected-change check).
- **PDF:** export each template.
  - executive / government / modern-research → **must be identical** (untouched).
  - **modern / corporate → must be identical at default settings**; this is the core behavior-preservation proof.
- **DOCX:** export each template → all 5 **must be identical** (DOCX generators untouched).

**The preset delta (the one intentional change):**
- With one design preset active that sets `sectionGap`/`paragraphGap`/`lineHeight`, export modern & corporate PDF **before and after**. Expected: *after* now matches the HTML preview where *before* did not. Confirm this is the direction of change (PDF → converges to Preview) and record it as the intended rule-10 fix, not a regression.

**Gate order:** `tsc --noEmit` → `eslint` → `next build` → manual renderer checks. All must pass before commit.

---

## 8. Risk report

| # | Risk | Likelihood | Severity | Class | Mitigation |
|---|---|---|---|---|---|
| R1 | Preset overrides now reach Modern/Corporate PDF → visible change when a preset is active | Medium (only if presets enabled/used) | Medium | **Medium** | Pre-flight feature-flag check; validate the before/after preset case explicitly (§7); document as intended rule-10 fix; revert available |
| R2 | `@react-pdf` renders `'Npt'` string differently from bare number | Low (disproven — exec/gov already use strings) | High if real | **Safe** | Verified by existing string-based PDFs; PDF visual check confirms |
| R3 | `borderBottomWidth` expects number but gets `'1pt'` string | Low | Medium | **Medium** | Map to `theme.borders.rawThickness` (number), not `.thickness` (string) — called out in §2 |
| R4 | A hidden consumer of a deleted `design-tokens` function | Very Low (grep: only 3 importers total, all enumerated) | High | **Safe** | Delete only after tsc proves zero references; migrate-before-delete order |
| R5 | `lineHeight` namespace move (`spacing`→`typography`) mis-wired | Low | Low | **Safe** | tsc catches; visual check confirms |
| R6 | DOCX assumed in-scope and altered | — | — | **Safe** | Explicitly out of scope; generators untouched (§4) |

**Highest residual risk is R1** — and it is a *correctness improvement* (PDF converging to Preview), not a regression, provided the preset case is validated and signed off. If presets are behind a disabled flag, R1 is currently unreachable and the fold is a pure no-op refactor.

---

## 9. Implementation size estimate

| Metric | Estimate |
|---|---|
| Files modified | 3 (2 consumers + design-tokens) |
| Files deleted | 0 |
| Net LOC | ~ −120 (six functions + interfaces removed; two import blocks shrink from 5 calls to 1) |
| Logic complexity | Low — mechanical token remap, no algorithm change |
| Behavioral surface | 2 PDF renderers; HTML/DOCX untouched |
| Risk ceiling | Medium (R1 preset delta) |
| Suggested effort | Small — one focused session; the cost is in **validation**, not editing |

---

## 10. Decisions required before implementation

1. **Vitest first?** Add characterization unit tests for `getResumeTheme` before the fold (needs the Tier-1 install from the testing audit), or proceed on manual reference diffs alone for M2.1?
2. **Preset delta (R1) policy:** confirm that making Modern/Corporate PDF honor preset overrides (matching Preview) is the desired outcome. If yes, this ships as-is. If the preset system should stay off for PDF, that's a separate explicit decision to encode in `resumeTheme`.
3. **Commit granularity:** single commit (recommended, clean revert) vs. split (consumer migration / dead-code deletion).

No production code will be written until these are settled.
