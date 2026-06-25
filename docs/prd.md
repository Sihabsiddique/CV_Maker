# CVForge Product Requirements Document (PRD)

## 1. Objectives & Goals
The objective of CVForge is to establish an end-to-end resume builder and optimization suite that enables job seekers and staffing agencies to manage, design, audit, and export resumes.

## 2. Core Functional Requirements

### 2.1 Resume Editor
- **Multi-Section Form**: Personal Info, Summary, Experience, Education, Skills, Languages, Projects, Certifications, References.
- **Section Visibility**: Users must be able to toggle visibility of any resume section.
- **Draggable Reordering**: Sections must be reorderable via keyboard or mouse controls.

### 2.2 Template Engine
- **Horizon Layout**: Dynamic, sidebar-focused, modern layout.
- **Executive Layout**: Clean, serif-styled, traditional layout.
- **Prestige Layout**: Elegant, high-impact aesthetic.
- **Switching Invariant**: Seamless template switching without state loss.
- **Appearance Control Panel**: Direct controls for:
  - Base Font Size
  - Section Heading Weight
  - Name Weight
  - Page Margins
  - Color Darkness & Primary Accent Hues

### 2.3 Import Wizard
- **Multi-Format Upload**: PDF and DOCX file dropzone.
- **OCR/Parser Extraction**: Automatically parse sections (Experience, Education, Skills, etc.) from files.
- **Extraction Report**: Structured modal with:
  - Extracted fields review
  - Discard/Keep toggle
  - Parsing confidence rating

### 2.4 Document Compilers
- **PDF Export**: Generate high-fidelity PDFs client-side without margins clipping.
- **DOCX Export**: Generate formatted Word documents using tables, paragraph spacing, and styles corresponding to chosen themes.

### 2.5 Revision Control
- **Autosave**: Automatic debounce-based draft synchronization to local store / remote state.
- **Version History**: Chronological restore points list.

### 2.6 ATS Scoring Engine
- **Keywords Match**: Analyze resume text against job description keywords.
- **ATS Score**: Compute a score between 0 and 100 with formatting suggestions (e.g., warning on empty summary or missing contact info).

## 3. Non-Functional Requirements
- **Performance SLA**: PDF compilation must take less than 1.5 seconds.
- **Accessibility**: 100% WCAG AA compliant contrast ratio and keyboard navigation.
- **Security**: Strict Row-Level Security (RLS) preventing users from reading or writing other tenants' CV drafts.

## 4. Release Criteria
- zero compilation errors under TypeScript `strict` mode.
- zero critical responsive layout bugs on Viewport sizes from 320px up to 1920px.
- ESLint checks must pass with zero errors.
