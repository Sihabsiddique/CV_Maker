/**
 * Public API for the Preview adapter.
 *
 * Consumes the renderer-agnostic ResumeDocumentModel IR and produces React
 * elements for the live HTML preview. Import from `@/adapters/preview`.
 */

export { PreviewAdapter, renderPreview, ResumePreview } from './PreviewAdapter';
export type { ResumePreviewProps } from './PreviewAdapter';
