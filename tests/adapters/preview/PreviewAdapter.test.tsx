/**
 * Unit tests for the Preview adapter (ResumeDocumentModel IR → React elements).
 *
 * Two concerns:
 *  1. Structural fidelity — driven by the real Executive IR (buildExecutiveModel),
 *     the adapter reproduces the document structure: name, contact lines with
 *     separators, uppercase section headings + dividers, bullets, entry meta,
 *     and the personal-info key/value grid.
 *  2. Node coverage — hand-built IR fragments exercise every block/inline
 *     variant the Executive builder doesn't emit (columns, table, image,
 *     standalone divider, sidebar, footer), proving the adapter's exhaustive
 *     visitor handles the full closed union, not just today's Executive subset.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { renderPreview, ResumePreview } from '@/adapters/preview';
import { buildExecutiveModel } from '@/templates/executive/executiveModelBuilder';
import { makeResumeData, makeAppearance } from '../../utilities/builders';
import type { ResumeDocumentModel, PageStyle } from '@/ir';

const appearance = makeAppearance();

/** A minimal, valid page style for hand-built model fragments. */
const PAGE: PageStyle = {
  paddingTop: '25.4mm',
  paddingBottom: '25.4mm',
  paddingLeft: '25.4mm',
  paddingRight: '25.4mm',
  fontFamily: { family: 'Calibri, sans-serif' },
  bodyFontSize: '13pt',
  bodyColor: '#000000',
  lineHeight: 1.5,
};

/** An empty centered header, reused where the header is not under test. */
function emptyHeader(): ResumeDocumentModel['header'] {
  return {
    alignment: 'centered',
    name: { type: 'text', text: 'Header Name' },
    contactLines: [],
    photo: null,
    rules: [],
  };
}

describe('PreviewAdapter — Executive IR structural fidelity', () => {
  function renderExecutive(data = makeResumeData()) {
    const model = buildExecutiveModel(data, appearance);
    return render(<ResumePreview model={model} />);
  }

  it('renders the candidate name as an h1', () => {
    renderExecutive(
      makeResumeData({
        personalInfo: { fullName: 'Ada Lovelace', address: 'London', email: 'ada@x.com', phone: '+44' },
      }),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeInTheDocument();
  });

  it('renders both contact lines with their separator glyphs', () => {
    const { container } = renderExecutive(
      makeResumeData({
        personalInfo: {
          fullName: 'Ada',
          address: 'London',
          email: 'ada@x.com',
          phone: '+44 000',
          linkedin: 'linkedin.com/in/ada',
        },
      }),
    );
    const header = container.querySelector('header')!;
    expect(header).toHaveTextContent('London | ada@x.com');
    expect(header).toHaveTextContent('linkedin.com/in/ada | Contact: +44 000');
  });

  it('renders each section heading as an uppercase-styled h2 with a divider', () => {
    const { container } = renderExecutive(makeResumeData({ summary: 'A summary.' }));
    const summaryHeading = screen.getByRole('heading', { level: 2, name: /summary/i });
    expect(summaryHeading).toHaveStyle({ textTransform: 'uppercase' });
    // Header has 0 rules here (no data), so every <hr> is a section divider.
    expect(container.querySelectorAll('hr').length).toBeGreaterThan(0);
  });

  it('renders skills as a bulleted list with a bold category label', () => {
    renderExecutive(
      makeResumeData({ skills: [{ id: 's1', category: 'Database', skills: 'PostgreSQL' }] }),
    );
    const items = screen.getAllByRole('listitem');
    expect(items.some((li) => li.textContent?.includes('Database:'))).toBe(true);
  });

  it('renders an experience entry with right-aligned meta and achievement bullets', () => {
    renderExecutive(
      makeResumeData({
        experience: [
          {
            id: 'e1',
            jobTitle: 'Engineer',
            company: 'Acme',
            location: 'London',
            startDate: '2020',
            endDate: '',
            isCurrent: true,
            responsibilities: ['Did work.'],
            achievements: ['Won an award.'],
          },
        ],
      }),
    );
    const section = screen.getByRole('heading', { name: /work experience/i }).closest('section')!;
    expect(section).toHaveTextContent('Engineer');
    expect(section).toHaveTextContent('London. 2020 - Present');
    expect(within(section).getByText('Won an award.')).toBeInTheDocument();
  });

  it('renders personal information as a key/value grid', () => {
    renderExecutive(
      makeResumeData({
        personalInfo: {
          fullName: 'X',
          address: 'A',
          email: 'e',
          phone: 'p',
          fatherName: 'Karim',
          nationality: 'Bangladeshi',
        },
      }),
    );
    const section = screen.getByRole('heading', { name: /personal information/i }).closest('section')!;
    expect(section).toHaveTextContent("Father's Name");
    expect(section).toHaveTextContent(': Karim');
    expect(section).toHaveTextContent(': Bangladeshi');
  });

  it('renders languages as an inline list separated by the bullet glyph', () => {
    renderExecutive(
      makeResumeData({
        languages: [
          { id: 'l1', name: 'English', fluency: 'Fluent' },
          { id: 'l2', name: 'Bangla', fluency: 'Native' },
        ],
      }),
    );
    const section = screen.getByRole('heading', { name: /language proficiency/i }).closest('section')!;
    expect(section).toHaveTextContent('English (Fluent) • Bangla (Native)');
  });
});

describe('PreviewAdapter — full node coverage', () => {
  it('renders a columns node as side-by-side blocks', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      sidebar: null,
      footer: null,
      sections: [
        {
          key: 'summary',
          title: 'Cols',
          heading: { uppercase: false, bold: false, color: '#000', size: '13pt', divider: null },
          blocks: [
            {
              type: 'columns',
              columns: [
                { width: '50%', blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Left col' }] }] },
                { width: '50%', blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Right col' }] }] },
              ],
            },
          ],
        },
      ],
    };
    render(<ResumePreview model={model} />);
    expect(screen.getByText('Left col')).toBeInTheDocument();
    expect(screen.getByText('Right col')).toBeInTheDocument();
  });

  it('renders a table node with cells and column widths', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      sidebar: null,
      footer: null,
      sections: [
        {
          key: 'summary',
          title: 'Tbl',
          heading: { uppercase: false, bold: false, color: '#000', size: '13pt', divider: null },
          blocks: [
            {
              type: 'table',
              bordered: true,
              columnWidths: ['30%', '70%'],
              rows: [
                [
                  { blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Cell A' }] }] },
                  { blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Cell B' }] }] },
                ],
              ],
            },
          ],
        },
      ],
    };
    const { container } = render(<ResumePreview model={model} />);
    expect(container.querySelector('table')).toBeInTheDocument();
    expect(container.querySelectorAll('col')).toHaveLength(2);
    expect(screen.getByText('Cell A')).toBeInTheDocument();
    expect(screen.getByText('Cell B')).toBeInTheDocument();
  });

  it('renders an image node', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      sidebar: null,
      footer: null,
      sections: [
        {
          key: 'profile',
          title: 'Img',
          heading: { uppercase: false, bold: false, color: '#000', size: '13pt', divider: null },
          blocks: [{ type: 'image', src: 'data:image/png;base64,AAAA', width: 96, height: 96, fit: 'contain' }],
        },
      ],
    };
    const { container } = render(<ResumePreview model={model} />);
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('src', 'data:image/png;base64,AAAA');
    expect(img).toHaveAttribute('width', '96');
  });

  it('renders a standalone divider block', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      sidebar: null,
      footer: null,
      sections: [
        {
          key: 'summary',
          title: 'Div',
          heading: { uppercase: false, bold: false, color: '#000', size: '13pt', divider: null },
          blocks: [{ type: 'divider', thickness: '1pt', color: '#000', opacity: 1, widthPercent: '100%' }],
        },
      ],
    };
    const { container } = render(<ResumePreview model={model} />);
    // No header rules, no heading divider → the only <hr> is the block divider.
    expect(container.querySelectorAll('hr')).toHaveLength(1);
  });

  it('renders a sidebar alongside the main body', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      footer: null,
      sidebar: {
        side: 'left',
        widthPercent: 30,
        blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Sidebar content' }] }],
      },
      sections: [
        {
          key: 'summary',
          title: 'Main',
          heading: { uppercase: false, bold: false, color: '#000', size: '13pt', divider: null },
          blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Main content' }] }],
        },
      ],
    };
    const { container } = render(<ResumePreview model={model} />);
    expect(container.querySelector('aside')).toHaveTextContent('Sidebar content');
    expect(container.querySelector('main')).toHaveTextContent('Main content');
  });

  it('renders a footer', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      sidebar: null,
      sections: [],
      footer: { blocks: [{ type: 'paragraph', runs: [{ type: 'text', text: 'Page footer' }] }] },
    };
    const { container } = render(<ResumePreview model={model} />);
    expect(container.querySelector('footer')).toHaveTextContent('Page footer');
  });

  it('renderPreview returns an element without a component wrapper', () => {
    const model: ResumeDocumentModel = {
      page: PAGE,
      header: emptyHeader(),
      sidebar: null,
      sections: [],
      footer: null,
    };
    const element = renderPreview(model);
    render(element);
    expect(screen.getByRole('heading', { level: 1, name: 'Header Name' })).toBeInTheDocument();
  });
});
