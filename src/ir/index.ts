/**
 * Public API for the ResumeDocumentModel IR.
 *
 * The renderer-agnostic intermediate representation that templates build and
 * adapters (Preview / PDF / DOCX) consume. Import from `@/ir` rather than the
 * individual modules.
 */

// Model: node type system.
export type {
  // Top level
  ResumeDocumentModel,
  PageStyle,
  // Header / structural
  HeaderNode,
  HeaderAlignment,
  FooterNode,
  SidebarNode,
  SectionNode,
  // Blocks
  BlockNode,
  BlockNodeType,
  ParagraphNode,
  BulletListNode,
  EntryNode,
  KeyValueGridNode,
  InlineListNode,
  ColumnsNode,
  ColumnNode,
  TableNode,
  TableCellNode,
  ImageNode,
  DividerNode,
  HeadingStyle,
  BlockAlignment,
  // Inline
  InlineNode,
  InlineNodeType,
  InlineLine,
  TextRun,
  SeparatorNode,
  // Font intent
  FontRef,
  FontWeightIntent,
  FontStyleIntent,
  TextTransformIntent,
} from './model';

// Adapter contracts + exhaustive dispatch helpers.
export type {
  ResumeAdapter,
  PreviewAdapter,
  PDFAdapter,
  DOCXAdapter,
  BlockVisitor,
  InlineVisitor,
} from './adapter';

export { dispatchBlock, dispatchInline, assertNever } from './adapter';
