/**
 * Adapter contracts for the ResumeDocumentModel IR.
 *
 * An adapter turns the renderer-agnostic IR into one concrete output:
 *  - PreviewAdapter → a Preview element (React node, in practice)
 *  - PDFAdapter     → a @react-pdf/renderer Document element
 *  - DOCXAdapter    → a docx Document
 *
 * The contracts are GENERIC over their output type so this module imports
 * nothing renderer-specific — the IR layer stays free of React/@react-pdf/docx.
 * Concrete adapters (M2.3) instantiate `TOutput` with their real return type,
 * e.g. `ResumeAdapter<ReactElement>`.
 *
 * Each adapter is expressed as a set of visitor methods over the closed node
 * unions. Because the unions are closed, an implementation that omits a node
 * type fails to satisfy the interface — the structural stand-in for the
 * not-yet-built visual regression suite.
 */

import type {
  ResumeDocumentModel,
  SectionNode,
  HeaderNode,
  FooterNode,
  SidebarNode,
  BlockNode,
  InlineNode,
  ParagraphNode,
  BulletListNode,
  EntryNode,
  KeyValueGridNode,
  InlineListNode,
  ColumnsNode,
  TableNode,
  ImageNode,
  DividerNode,
} from './model';

/**
 * Handlers for every block-node variant. Keyed by the node's `type`
 * discriminant so implementations are exhaustive by construction.
 */
export interface BlockVisitor<TOutput> {
  paragraph(node: ParagraphNode): TOutput;
  bulletList(node: BulletListNode): TOutput;
  entry(node: EntryNode): TOutput;
  keyValueGrid(node: KeyValueGridNode): TOutput;
  inlineList(node: InlineListNode): TOutput;
  columns(node: ColumnsNode): TOutput;
  table(node: TableNode): TOutput;
  image(node: ImageNode): TOutput;
  divider(node: DividerNode): TOutput;
}

/** Handlers for inline (leaf) nodes. */
export interface InlineVisitor<TInlineOutput> {
  text(node: Extract<InlineNode, { type: 'text' }>): TInlineOutput;
  separator(node: Extract<InlineNode, { type: 'separator' }>): TInlineOutput;
}

/**
 * The full adapter contract. `TOutput` is the renderer's element/document type
 * (e.g. ReactElement for Preview/PDF, docx `Document` for DOCX).
 */
export interface ResumeAdapter<TOutput> {
  /** Entry point: render the whole document. */
  render(model: ResumeDocumentModel): TOutput;

  renderHeader(node: HeaderNode): TOutput;
  renderSidebar(node: SidebarNode): TOutput;
  renderSection(node: SectionNode): TOutput;
  renderFooter(node: FooterNode): TOutput;
  renderBlock(node: BlockNode): TOutput;
}

/** Named adapter aliases for the three concrete renderers (M2.3). */
export type PreviewAdapter<TElement> = ResumeAdapter<TElement>;
export type PDFAdapter<TDocument> = ResumeAdapter<TDocument>;
export type DOCXAdapter<TDocument> = ResumeAdapter<TDocument>;

/**
 * Exhaustive dispatch over a BlockNode using a BlockVisitor. The `never`
 * fallthrough makes the compiler reject the code if a block variant is added
 * to the union but not to the visitor — the exhaustiveness guarantee the IR
 * design relies on. Concrete adapters delegate to this helper.
 */
export function dispatchBlock<TOutput>(
  node: BlockNode,
  visitor: BlockVisitor<TOutput>,
): TOutput {
  switch (node.type) {
    case 'paragraph':
      return visitor.paragraph(node);
    case 'bulletList':
      return visitor.bulletList(node);
    case 'entry':
      return visitor.entry(node);
    case 'keyValueGrid':
      return visitor.keyValueGrid(node);
    case 'inlineList':
      return visitor.inlineList(node);
    case 'columns':
      return visitor.columns(node);
    case 'table':
      return visitor.table(node);
    case 'image':
      return visitor.image(node);
    case 'divider':
      return visitor.divider(node);
    default:
      return assertNever(node);
  }
}

/** Exhaustive dispatch over an InlineNode using an InlineVisitor. */
export function dispatchInline<TInlineOutput>(
  node: InlineNode,
  visitor: InlineVisitor<TInlineOutput>,
): TInlineOutput {
  switch (node.type) {
    case 'text':
      return visitor.text(node);
    case 'separator':
      return visitor.separator(node);
    default:
      return assertNever(node);
  }
}

/**
 * Compile-time exhaustiveness guard. Reaching this with a non-`never` value is
 * a type error; at runtime it throws, surfacing any malformed IR node.
 */
export function assertNever(node: never): never {
  throw new Error(`Unhandled IR node: ${JSON.stringify(node)}`);
}
