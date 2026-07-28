/**
 * Unit tests for the ResumeDocumentModel IR.
 *
 * The IR is a type system + two dispatch helpers. There is no rendering logic
 * to test, so these tests assert two things:
 *  1. The public API shape is stable and constructible (a full, valid model can
 *     be built from the exported types).
 *  2. The dispatch helpers route every node variant to the correct visitor
 *     method and enforce exhaustiveness.
 */
import { describe, it, expect, vi } from 'vitest';
import {
  dispatchBlock,
  dispatchInline,
  assertNever,
  type ResumeDocumentModel,
  type BlockNode,
  type InlineNode,
  type BlockVisitor,
  type InlineVisitor,
} from '@/ir';

describe('ResumeDocumentModel construction', () => {
  it('builds a complete, well-typed document from the public API', () => {
    const model: ResumeDocumentModel = {
      page: {
        paddingTop: '25.4mm',
        paddingBottom: '25.4mm',
        paddingLeft: '25.4mm',
        paddingRight: '25.4mm',
        fontFamily: { family: 'Calibri, sans-serif' },
        bodyFontSize: '13pt',
        bodyColor: '#000000',
        lineHeight: 1.5,
      },
      header: {
        alignment: 'centered',
        name: { type: 'text', text: 'Test Candidate', weight: 'bold' },
        contactLines: [
          [
            { type: 'text', text: 'test@example.com' },
            { type: 'separator', glyph: '|' },
            { type: 'text', text: '+10000000000' },
          ],
        ],
        photo: null,
        rules: [],
      },
      sections: [
        {
          key: 'summary',
          title: 'Summary',
          heading: { uppercase: true, bold: true, color: '#000', size: '16pt', divider: null },
          blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'A summary.' }], align: 'justify' }],
        },
      ],
      sidebar: null,
      footer: null,
    };

    expect(model.sections).toHaveLength(1);
    expect(model.header.name.text).toBe('Test Candidate');
  });
});

describe('dispatchBlock', () => {
  // A visitor that records which method fired, returning the node type string.
  const visitor: BlockVisitor<string> = {
    paragraph: () => 'paragraph',
    bulletList: () => 'bulletList',
    entry: () => 'entry',
    keyValueGrid: () => 'keyValueGrid',
    inlineList: () => 'inlineList',
    columns: () => 'columns',
    table: () => 'table',
    image: () => 'image',
    divider: () => 'divider',
  };

  const samples: BlockNode[] = [
    { type: 'paragraph', runs: [] },
    { type: 'bulletList', items: [] },
    { type: 'entry', primary: [] },
    { type: 'keyValueGrid', rows: [], labelColumnWidth: '155px' },
    { type: 'inlineList', items: [], separator: '•' },
    { type: 'columns', columns: [] },
    { type: 'table', rows: [] },
    { type: 'image', src: 'x', width: 92, height: 92 },
    { type: 'divider', thickness: '1pt', color: '#000', opacity: 1, widthPercent: '100%' },
  ];

  it('routes every block variant to its matching visitor method', () => {
    for (const node of samples) {
      expect(dispatchBlock(node, visitor)).toBe(node.type);
    }
  });

  it('covers all nine block variants exactly once', () => {
    const routed = samples.map((n) => dispatchBlock(n, visitor));
    expect(new Set(routed).size).toBe(samples.length);
  });
});

describe('dispatchInline', () => {
  const visitor: InlineVisitor<string> = {
    text: (n) => `text:${n.text}`,
    separator: (n) => `sep:${n.glyph}`,
  };

  it('routes text and separator nodes to their handlers', () => {
    const text: InlineNode = { type: 'text', text: 'hi' };
    const sep: InlineNode = { type: 'separator', glyph: '|' };
    expect(dispatchInline(text, visitor)).toBe('text:hi');
    expect(dispatchInline(sep, visitor)).toBe('sep:|');
  });
});

describe('assertNever', () => {
  it('throws when reached at runtime with a malformed node', () => {
    // Cast through unknown: the whole point is guarding against a value the
    // type system believes is impossible.
    expect(() => assertNever({ type: 'bogus' } as unknown as never)).toThrow(/Unhandled IR node/);
  });

  it('is invoked by dispatchBlock for an unknown discriminant', () => {
    const visitor = { paragraph: vi.fn() } as unknown as BlockVisitor<string>;
    expect(() => dispatchBlock({ type: 'ghost' } as unknown as BlockNode, visitor)).toThrow(
      /Unhandled IR node/,
    );
  });
});
