/**
 * Preview adapter — ResumeDocumentModel IR → React elements (M3).
 *
 * The first concrete `ResumeAdapter`. It consumes the renderer-agnostic IR
 * produced by a template's model builder (e.g. `buildExecutiveModel`) and emits
 * a React element tree for the live HTML preview. Renderer coupling (React,
 * CSS) lives HERE, never in `@/ir`.
 *
 * Exhaustiveness is compiler-enforced: this class implements `BlockVisitor` and
 * `InlineVisitor` and routes through `dispatchBlock`/`dispatchInline`, so any
 * node variant added to the closed IR union that this adapter forgets to handle
 * fails to type-check.
 *
 * All style values (sizes, colors, thicknesses) are read from the IR, which
 * already resolved them from `getResumeTheme` — the single token source. The
 * adapter contributes only inter-node layout (spacing, flex/grid structure),
 * which the IR deliberately omits.
 */

import React, { type ReactElement } from "react";
import {
  dispatchBlock,
  dispatchInline,
  type ResumeAdapter,
  type BlockVisitor,
  type InlineVisitor,
  type ResumeDocumentModel,
  type SectionNode,
  type HeaderNode,
  type FooterNode,
  type SidebarNode,
  type BlockNode,
  type InlineNode,
  type InlineLine,
  type ParagraphNode,
  type BulletListNode,
  type EntryNode,
  type KeyValueGridNode,
  type InlineListNode,
  type ColumnsNode,
  type TableNode,
  type ImageNode,
  type DividerNode,
  type TextRun,
  type SeparatorNode,
  type BlockAlignment,
} from "@/ir";

// ---------------------------------------------------------------------------
// Style mapping helpers (IR intent → React CSSProperties)
// ---------------------------------------------------------------------------

function runStyle(run: TextRun): React.CSSProperties {
  const style: React.CSSProperties = {};
  if (run.weight) style.fontWeight = run.weight === "bold" ? "bold" : "normal";
  if (run.style) style.fontStyle = run.style;
  if (run.color) style.color = run.color;
  if (run.size) style.fontSize = run.size;
  if (run.transform && run.transform !== "none")
    style.textTransform = run.transform;
  return style;
}

function dividerStyle(node: Omit<DividerNode, "type">): React.CSSProperties {
  const style: React.CSSProperties = {
    borderTopWidth: node.thickness,
    borderTopStyle: "solid",
    borderColor: node.color,
    opacity: node.opacity,
    width: node.widthPercent,
    marginTop: 0,
    marginBottom: 0,
  };
  if (node.align === "center") {
    style.marginLeft = "auto";
    style.marginRight = "auto";
  }
  return style;
}

/** A separator glyph is rendered with a space on each side, matching prose. */
function separatorText(node: SeparatorNode): string {
  return ` ${node.glyph} `;
}

// ---------------------------------------------------------------------------
// Adapter
// ---------------------------------------------------------------------------

/**
 * Concrete preview adapter. Instantiated per render (cheap, stateless beyond
 * the model passed to `render`). Prefer the `renderPreview` / `ResumePreview`
 * exports below over constructing this directly.
 */
export class PreviewAdapter
  implements
    ResumeAdapter<ReactElement>,
    BlockVisitor<ReactElement>,
    InlineVisitor<ReactElement>
{
  // --- Inline visitor ----------------------------------------------------

  text(node: TextRun): ReactElement {
    return <span style={runStyle(node)}>{node.text}</span>;
  }

  separator(node: SeparatorNode): ReactElement {
    return <span>{separatorText(node)}</span>;
  }

  /** Render one inline line (an ordered list of runs/separators). */
  private renderLine(line: InlineLine): ReactElement {
    return (
      <>
        {line.map((inline: InlineNode, i: number) => (
          <React.Fragment key={i}>
            {dispatchInline(inline, this)}
          </React.Fragment>
        ))}
      </>
    );
  }

  // --- Block visitor -----------------------------------------------------

  paragraph(node: ParagraphNode): ReactElement {
    const style: React.CSSProperties = {
      textAlign: this.cssAlign(node.align),
      margin: 0,
    };
    return <p style={style}>{this.renderLine(node.runs)}</p>;
  }

  bulletList(node: BulletListNode): ReactElement {
    return (
      <ul
        className="list-disc"
        style={{ marginLeft: "18pt", marginTop: 0, marginBottom: 0 }}
      >
        {node.items.map((item, i) => (
          <li key={i} style={{ paddingLeft: "4pt", marginBottom: "2pt" }}>
            {this.renderLine(item)}
          </li>
        ))}
      </ul>
    );
  }

  entry(node: EntryNode): ReactElement {
    return (
      <div style={{ marginBottom: "8pt" }}>
        <div className="flex justify-between">
          <span>{this.renderLine(node.primary)}</span>
          {node.meta ? <span>{this.renderLine(node.meta)}</span> : null}
        </div>
        {node.secondary ? (
          <div style={{ marginBottom: "4pt" }}>
            {this.renderLine(node.secondary)}
          </div>
        ) : null}
        {node.bullets && node.bullets.length > 0 ? (
          <ul
            className="list-disc"
            style={{ marginLeft: "18pt", marginTop: 0, marginBottom: 0 }}
          >
            {node.bullets.map((b, i) => (
              <li key={i} style={{ paddingLeft: "4pt", marginBottom: "2pt" }}>
                {this.renderLine(b)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  keyValueGrid(node: KeyValueGridNode): ReactElement {
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `${node.labelColumnWidth} 1fr`,
          columnGap: "8pt",
        }}
      >
        {node.rows.map((row, i) => (
          <React.Fragment key={i}>
            <div>{row.label}</div>
            <div>: {row.value}</div>
          </React.Fragment>
        ))}
      </div>
    );
  }

  inlineList(node: InlineListNode): ReactElement {
    const sep: SeparatorNode = { type: "separator", glyph: node.separator };
    return (
      <div>
        {node.items.map((item, i) => (
          <React.Fragment key={i}>
            {this.renderLine(item)}
            {i < node.items.length - 1 ? (
              <span>{separatorText(sep)}</span>
            ) : null}
          </React.Fragment>
        ))}
      </div>
    );
  }

  columns(node: ColumnsNode): ReactElement {
    return (
      <div className="flex" style={{ gap: "16pt" }}>
        {node.columns.map((col, i) => (
          <div key={i} style={{ width: col.width }}>
            {col.blocks.map((block, j) => (
              <React.Fragment key={j}>{this.renderBlock(block)}</React.Fragment>
            ))}
          </div>
        ))}
      </div>
    );
  }

  table(node: TableNode): ReactElement {
    const borderCss = node.bordered ? "1px solid currentColor" : undefined;
    return (
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        {node.columnWidths ? (
          <colgroup>
            {node.columnWidths.map((w, i) => (
              <col key={i} style={{ width: w }} />
            ))}
          </colgroup>
        ) : null}
        <tbody>
          {node.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td
                  key={c}
                  colSpan={cell.colSpan}
                  style={{ border: borderCss, verticalAlign: "top" }}
                >
                  {cell.blocks.map((block, b) => (
                    <React.Fragment key={b}>
                      {this.renderBlock(block)}
                    </React.Fragment>
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  image(node: ImageNode): ReactElement {
    // A plain <img> is intentional: the IR supplies arbitrary sources
    // (e.g. base64 data URLs) with explicit width/height and object-fit so the
    // preview mirrors the export output exactly. next/image would alter this
    // rendering and require loader configuration for data URLs.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={node.src}
        alt=""
        width={node.width}
        height={node.height}
        style={{ objectFit: node.fit ?? "cover" }}
      />
    );
  }

  divider(node: DividerNode): ReactElement {
    return <hr style={dividerStyle(node)} />;
  }

  // --- Structural render methods ----------------------------------------

  renderBlock(node: BlockNode): ReactElement {
    return dispatchBlock(node, this);
  }

  renderHeader(node: HeaderNode): ReactElement {
    const alignClass =
      node.alignment === "centered"
        ? "text-center"
        : node.alignment === "split"
          ? "flex justify-between items-center"
          : "text-left";

    return (
      <header className={alignClass} style={{ marginBottom: "18pt" }}>
        {node.photo ? this.image(node.photo) : null}
        <h1
          className="leading-none"
          style={{ ...runStyle(node.name), marginBottom: "4pt" }}
        >
          {node.name.text}
        </h1>
        {node.rules[0] ? (
          <hr
            style={{
              ...dividerStyle(node.rules[0]),
              marginTop: "8pt",
              marginBottom: "8pt",
            }}
          />
        ) : null}
        <div className="leading-tight">
          {node.contactLines.map((line, i) => (
            <p key={i} style={{ margin: 0, marginBottom: "2pt" }}>
              {this.renderLine(line)}
            </p>
          ))}
        </div>
        {node.rules[1] ? (
          <hr
            style={{
              ...dividerStyle(node.rules[1]),
              marginTop: "8pt",
              marginBottom: "8pt",
            }}
          />
        ) : null}
      </header>
    );
  }

  renderSection(node: SectionNode): ReactElement {
    const heading = node.heading;
    const headingStyle: React.CSSProperties = {
      fontSize: heading.size,
      fontWeight: heading.bold ? "bold" : "normal",
      color: heading.color,
      textTransform: heading.uppercase ? "uppercase" : "none",
      marginBottom: "2pt",
    };

    return (
      <section style={{ marginBottom: "12pt" }}>
        <h2 className="leading-none" style={headingStyle}>
          {node.title}
        </h2>
        {heading.divider ? (
          <hr
            style={{ ...dividerStyle(heading.divider), marginBottom: "8pt" }}
          />
        ) : null}
        {node.blocks.map((block, i) => (
          <React.Fragment key={i}>{this.renderBlock(block)}</React.Fragment>
        ))}
      </section>
    );
  }

  renderSidebar(node: SidebarNode): ReactElement {
    return (
      <aside style={{ width: `${node.widthPercent}%` }}>
        {node.blocks.map((block, i) => (
          <React.Fragment key={i}>{this.renderBlock(block)}</React.Fragment>
        ))}
      </aside>
    );
  }

  renderFooter(node: FooterNode): ReactElement {
    return (
      <footer>
        {node.blocks.map((block, i) => (
          <React.Fragment key={i}>{this.renderBlock(block)}</React.Fragment>
        ))}
      </footer>
    );
  }

  render(model: ResumeDocumentModel): ReactElement {
    const containerStyle: React.CSSProperties = {
      paddingTop: model.page.paddingTop,
      paddingBottom: model.page.paddingBottom,
      paddingLeft: model.page.paddingLeft,
      paddingRight: model.page.paddingRight,
      fontFamily: model.page.fontFamily.family,
      fontSize: model.page.bodyFontSize,
      color: model.page.bodyColor,
      lineHeight: model.page.lineHeight,
    };

    const body = (
      <>
        {model.sections.map((s) => (
          <React.Fragment key={s.key}>{this.renderSection(s)}</React.Fragment>
        ))}
      </>
    );

    return (
      <div
        className="bg-white box-border mx-auto relative"
        style={containerStyle}
      >
        {this.renderHeader(model.header)}
        {model.sidebar ? (
          <div className="flex" style={{ gap: "16pt" }}>
            {model.sidebar.side === "left"
              ? this.renderSidebar(model.sidebar)
              : null}
            <main style={{ flex: 1 }}>{body}</main>
            {model.sidebar.side === "right"
              ? this.renderSidebar(model.sidebar)
              : null}
          </div>
        ) : (
          <main>{body}</main>
        )}
        {model.footer ? this.renderFooter(model.footer) : null}
      </div>
    );
  }

  // --- Local helpers -----------------------------------------------------

  private cssAlign(
    align: BlockAlignment | undefined,
  ): React.CSSProperties["textAlign"] {
    return align ?? undefined;
  }
}

/** Render an IR document to a React element via a fresh adapter instance. */
export function renderPreview(model: ResumeDocumentModel): ReactElement {
  return new PreviewAdapter().render(model);
}

export interface ResumePreviewProps {
  model: ResumeDocumentModel;
}

/** Thin React component wrapper around {@link renderPreview}. */
export function ResumePreview({ model }: ResumePreviewProps): ReactElement {
  return renderPreview(model);
}
