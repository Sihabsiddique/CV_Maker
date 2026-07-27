/**
 * ResumeDocumentModel — the renderer-agnostic intermediate representation (IR).
 *
 * A template builds ONE of these from `ResumeData` + `ResumeTheme`. Three
 * adapters (Preview / PDF / DOCX) consume it. The IR describes *what* the
 * document contains and *in what order* — never *how a specific renderer draws
 * it*. There are deliberately NO imports from React, @react-pdf/renderer, or
 * docx in this module: renderer coupling lives only in adapters (M2.3).
 *
 * Measurements are pre-resolved strings/numbers sourced from `ResumeTheme`
 * (e.g. '13pt', '25.4mm'). The IR carries them as semantic style intents, not
 * as renderer-specific CSS objects.
 *
 * Every node is a member of a closed, discriminated union keyed by `type`, so
 * each adapter's dispatch is exhaustive and the compiler flags any node an
 * adapter forgets to handle (see ./visitor).
 */

import type { TemplateSection } from '@/types/template.types';

// ---------------------------------------------------------------------------
// Discriminant tags
// ---------------------------------------------------------------------------

/** Inline (leaf) node discriminants. */
export type InlineNodeType = 'text' | 'separator';

/** Block-level node discriminants. */
export type BlockNodeType =
  | 'paragraph'
  | 'bulletList'
  | 'entry'
  | 'keyValueGrid'
  | 'inlineList'
  | 'columns'
  | 'table'
  | 'image'
  | 'divider';

// ---------------------------------------------------------------------------
// Font intent (resolved per-renderer by the adapter)
// ---------------------------------------------------------------------------

/**
 * Font expressed as intent, not resolution. The CSS family string is carried
 * verbatim; each adapter resolves it to its own font system (Preview uses it
 * directly, PDF maps to a @react-pdf built-in, DOCX uses the family name).
 * This is the single genuinely renderer-specific concern, kept as data.
 */
export interface FontRef {
  family: string;
}

// ---------------------------------------------------------------------------
// Inline nodes (leaf level)
// ---------------------------------------------------------------------------

export type FontWeightIntent = 'normal' | 'bold';
export type FontStyleIntent = 'normal' | 'italic';
export type TextTransformIntent = 'none' | 'uppercase';

/** A run of styled text. Named to mirror the docx/react-pdf "run" concept. */
export interface TextRun {
  type: 'text';
  text: string;
  weight?: FontWeightIntent;
  style?: FontStyleIntent;
  color?: string;
  /** Font size as a unit-bearing string (e.g. '13pt'); defaults to body size. */
  size?: string;
  transform?: TextTransformIntent;
}

/** A literal separator glyph rendered identically across renderers. */
export interface SeparatorNode {
  type: 'separator';
  glyph: '|' | '•' | '-' | '/';
}

export type InlineNode = TextRun | SeparatorNode;

/** One visual line = an ordered list of inline runs/separators. */
export type InlineLine = InlineNode[];

// ---------------------------------------------------------------------------
// Style intents for blocks
// ---------------------------------------------------------------------------

export type BlockAlignment = 'left' | 'center' | 'right' | 'justify';

/** Divider / rule styling, resolved from theme borders. */
export interface DividerNode {
  type: 'divider';
  thickness: string;
  color: string;
  /** 0–1. */
  opacity: number;
  /** e.g. '100%'. */
  widthPercent: string;
  align?: 'center' | 'full';
}

/** How a section heading presents. Divider is the optional underline rule. */
export interface HeadingStyle {
  uppercase: boolean;
  bold: boolean;
  color: string;
  size: string;
  divider: Omit<DividerNode, 'type'> | null;
}

// ---------------------------------------------------------------------------
// Block nodes
// ---------------------------------------------------------------------------

/** A paragraph of inline runs (summary, justified body text). */
export interface ParagraphNode {
  type: 'paragraph';
  runs: InlineLine;
  align?: BlockAlignment;
}

/** A bulleted list; each item is a line of inline runs. */
export interface BulletListNode {
  type: 'bulletList';
  items: InlineLine[];
}

/**
 * A titled entry row (experience / education / training):
 * a primary line with optional right-aligned meta, a secondary line, and bullets.
 */
export interface EntryNode {
  type: 'entry';
  primary: InlineLine;
  meta?: InlineLine;
  secondary?: InlineLine;
  bullets?: InlineLine[];
}

/** A label/value grid (personal-info block). */
export interface KeyValueGridNode {
  type: 'keyValueGrid';
  rows: { label: string; value: string }[];
  labelColumnWidth: string;
}

/** Inline enumeration (languages: "English (Fluent) • Bangla (Native)"). */
export interface InlineListNode {
  type: 'inlineList';
  items: InlineLine[];
  separator: SeparatorNode['glyph'];
}

/** A single column within a ColumnsNode. */
export interface ColumnNode {
  /** Width intent, e.g. '50%' or '200pt'. */
  width: string;
  blocks: BlockNode[];
}

/** Multi-column layout (references grid, two-column bodies). */
export interface ColumnsNode {
  type: 'columns';
  columns: ColumnNode[];
}

/** A single table cell holding block content. */
export interface TableCellNode {
  blocks: BlockNode[];
  /** Column span; defaults to 1. */
  colSpan?: number;
}

/** A tabular block. Borders are intent flags; adapters draw them natively. */
export interface TableNode {
  type: 'table';
  rows: TableCellNode[][];
  /** Column width intents, one per column (e.g. ['30%', '70%']). */
  columnWidths?: string[];
  bordered?: boolean;
}

/** An image (profile photo or logo). Size in px; adapters convert units. */
export interface ImageNode {
  type: 'image';
  src: string;
  /** Pixels. */
  width: number;
  /** Pixels. */
  height: number;
  fit?: 'cover' | 'contain';
}

/** The closed union of block-level nodes. */
export type BlockNode =
  | ParagraphNode
  | BulletListNode
  | EntryNode
  | KeyValueGridNode
  | InlineListNode
  | ColumnsNode
  | TableNode
  | ImageNode
  | DividerNode;

// ---------------------------------------------------------------------------
// Structural nodes
// ---------------------------------------------------------------------------

export type HeaderAlignment = 'centered' | 'left' | 'split';

/** Page-level geometry and defaults, resolved from ResumeTheme. */
export interface PageStyle {
  paddingTop: string;
  paddingBottom: string;
  paddingLeft: string;
  paddingRight: string;
  fontFamily: FontRef;
  bodyFontSize: string;
  bodyColor: string;
  lineHeight: number;
}

/** The header band: name, contact lines, optional photo, optional rules. */
export interface HeaderNode {
  alignment: HeaderAlignment;
  name: TextRun;
  contactLines: InlineLine[];
  photo: ImageNode | null;
  rules: DividerNode[];
}

/** Footer band, repeated per page by renderers that support it. */
export interface FooterNode {
  blocks: BlockNode[];
}

/** A side column (two-column templates). widthPercent of the page body. */
export interface SidebarNode {
  side: 'left' | 'right';
  widthPercent: number;
  blocks: BlockNode[];
}

/** A content section. Its position in `sections` IS the section order. */
export interface SectionNode {
  key: TemplateSection;
  title: string;
  heading: HeadingStyle;
  blocks: BlockNode[];
  /** Hint to keep the section un-split across pages (PDF wrap={false}). */
  keepTogether?: boolean;
}

// ---------------------------------------------------------------------------
// Document root
// ---------------------------------------------------------------------------

/**
 * The complete renderer-agnostic resume document. Produced by a template's
 * layout builder; consumed by the three adapters.
 */
export interface ResumeDocumentModel {
  page: PageStyle;
  header: HeaderNode;
  sidebar: SidebarNode | null;
  sections: SectionNode[];
  footer: FooterNode | null;
}

// ---------------------------------------------------------------------------
// Type guards (runtime narrowing over the discriminated unions)
// ---------------------------------------------------------------------------

export function isTextRun(node: InlineNode): node is TextRun {
  return node.type === 'text';
}

export function isSeparator(node: InlineNode): node is SeparatorNode {
  return node.type === 'separator';
}

export function isParagraph(node: BlockNode): node is ParagraphNode {
  return node.type === 'paragraph';
}

export function isBulletList(node: BlockNode): node is BulletListNode {
  return node.type === 'bulletList';
}

export function isEntry(node: BlockNode): node is EntryNode {
  return node.type === 'entry';
}

export function isKeyValueGrid(node: BlockNode): node is KeyValueGridNode {
  return node.type === 'keyValueGrid';
}

export function isInlineList(node: BlockNode): node is InlineListNode {
  return node.type === 'inlineList';
}

export function isColumns(node: BlockNode): node is ColumnsNode {
  return node.type === 'columns';
}

export function isTable(node: BlockNode): node is TableNode {
  return node.type === 'table';
}

export function isImage(node: BlockNode): node is ImageNode {
  return node.type === 'image';
}

export function isDivider(node: BlockNode): node is DividerNode {
  return node.type === 'divider';
}
