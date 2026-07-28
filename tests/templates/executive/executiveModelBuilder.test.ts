/**
 * Unit tests for the Executive IR builder (buildExecutiveModel).
 *
 * These assert the builder's mapping from ResumeData → ResumeDocumentModel:
 * section presence/order, node shapes, and that every token comes from
 * getResumeTheme('executive'). No rendering is exercised — the adapters are
 * out of scope for M2.3's pilot.
 */
import { describe, it, expect } from 'vitest';
import { buildExecutiveModel } from '@/templates/executive/executiveModelBuilder';
import { getResumeTheme } from '@/styles/resumeTheme';
import { isTextRun } from '@/ir/model';
import type { BulletListNode, EntryNode, InlineListNode, KeyValueGridNode, ParagraphNode } from '@/ir';
import { makeResumeData, makeAppearance } from '../../utilities/builders';

const appearance = makeAppearance();

describe('buildExecutiveModel — page + header', () => {
  it('sources page geometry and fonts from getResumeTheme(executive)', () => {
    const theme = getResumeTheme(appearance, 'executive');
    const model = buildExecutiveModel(makeResumeData(), appearance);

    expect(model.page.paddingTop).toBe(theme.page.paddingTop);
    expect(model.page.bodyFontSize).toBe(theme.typography.bodyTextSize);
    expect(model.page.fontFamily.family).toBe(theme.typography.fontFamily);
    expect(model.page.lineHeight).toBe(theme.typography.lineHeight);
  });

  it('builds a centered header with name, two contact lines, and two rules', () => {
    const model = buildExecutiveModel(
      makeResumeData({
        personalInfo: {
          fullName: 'Ada Lovelace',
          address: 'London',
          email: 'ada@example.com',
          phone: '+44 000',
          linkedin: 'linkedin.com/in/ada',
        },
      }),
      appearance,
    );

    expect(model.header.alignment).toBe('centered');
    expect(model.header.name.text).toBe('Ada Lovelace');
    expect(model.header.photo).toBeNull();
    expect(model.header.contactLines).toHaveLength(2);
    expect(model.header.rules).toHaveLength(2);
    // Contact line 1: address | email
    const [addr, sep, email] = model.header.contactLines[0];
    expect(isTextRun(addr) && addr.text).toBe('London');
    expect(sep.type).toBe('separator');
    expect(isTextRun(email) && email.text).toBe('ada@example.com');
  });

  it('is renderer-agnostic: never emits a sidebar or footer for Executive', () => {
    const model = buildExecutiveModel(makeResumeData(), appearance);
    expect(model.sidebar).toBeNull();
    expect(model.footer).toBeNull();
  });
});

describe('buildExecutiveModel — section presence + order', () => {
  it('emits only Personal Information for an empty resume', () => {
    const model = buildExecutiveModel(makeResumeData(), appearance);
    expect(model.sections.map((s) => s.key)).toEqual(['profile']);
  });

  it('orders populated sections to mirror the template', () => {
    const data = makeResumeData({
      summary: 'A summary.',
      skills: [{ id: 's1', category: 'Lang', skills: 'TS' }],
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
      education: [{ id: 'ed1', degree: 'BSc', institution: 'Uni', startDate: '2015', endDate: '2019', gpa: '4.0' }],
      languages: [{ id: 'l1', name: 'English', fluency: 'Fluent' }],
      extracurricular: [{ id: 'x1', role: 'Lead', organization: 'Club' }],
      certifications: [{ id: 'c1', name: 'PMP' }],
    });

    const model = buildExecutiveModel(data, appearance);
    expect(model.sections.map((s) => s.key)).toEqual([
      'summary',
      'skills',
      'experience',
      'education',
      'languages',
      'extracurricular',
      'profile',
      'certifications',
    ]);
  });

  it('applies the shared uppercase, underlined heading style to every section', () => {
    const theme = getResumeTheme(appearance, 'executive');
    const model = buildExecutiveModel(makeResumeData({ summary: 'x' }), appearance);
    for (const s of model.sections) {
      expect(s.heading.uppercase).toBe(true);
      expect(s.heading.color).toBe(theme.colors.headingColor);
      expect(s.heading.size).toBe(theme.typography.sectionHeadingSize);
      expect(s.heading.divider).not.toBeNull();
    }
  });
});

describe('buildExecutiveModel — block mapping', () => {
  it('maps summary to a justified paragraph', () => {
    const model = buildExecutiveModel(makeResumeData({ summary: 'Hello world.' }), appearance);
    const summary = model.sections.find((s) => s.key === 'summary')!;
    const para = summary.blocks[0] as ParagraphNode;
    expect(para.type).toBe('paragraph');
    expect(para.align).toBe('justify');
    expect((para.runs[0] as { text: string }).text).toBe('Hello world.');
  });

  it('maps skills to a bulletList with bold category prefix', () => {
    const model = buildExecutiveModel(
      makeResumeData({ skills: [{ id: 's1', category: 'Database', skills: 'PostgreSQL' }] }),
      appearance,
    );
    const list = model.sections.find((s) => s.key === 'skills')!.blocks[0] as BulletListNode;
    expect(list.type).toBe('bulletList');
    const [label, value] = list.items[0];
    expect(isTextRun(label) && label.weight).toBe('bold');
    expect(isTextRun(label) && label.text).toBe('Database:');
    expect(isTextRun(value) && value.text).toBe(' PostgreSQL');
  });

  it('maps each experience to an entry plus responsibilities paragraph plus achievements bullets', () => {
    const model = buildExecutiveModel(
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
            responsibilities: ['A.', 'B.'],
            achievements: ['Won.'],
          },
        ],
      }),
      appearance,
    );
    const blocks = model.sections.find((s) => s.key === 'experience')!.blocks;
    const entry = blocks[0] as EntryNode;
    expect(entry.type).toBe('entry');
    expect((entry.primary[0] as { text: string }).text).toBe('Engineer');
    // isCurrent → "Present"; location gets ". " suffix.
    expect((entry.meta![0] as { text: string }).text).toBe('London. 2020 - Present');
    expect((entry.secondary![0] as { text: string }).text).toBe('Acme');
    expect((blocks[1] as ParagraphNode).type).toBe('paragraph');
    expect((blocks[1] as ParagraphNode).align).toBe('justify');
    expect((blocks[2] as BulletListNode).items).toHaveLength(1);
  });

  it('maps languages to an inlineList with a bullet separator', () => {
    const model = buildExecutiveModel(
      makeResumeData({
        languages: [
          { id: 'l1', name: 'English', fluency: 'Fluent' },
          { id: 'l2', name: 'Bangla', fluency: 'Native' },
        ],
      }),
      appearance,
    );
    const list = model.sections.find((s) => s.key === 'languages')!.blocks[0] as InlineListNode;
    expect(list.type).toBe('inlineList');
    expect(list.separator).toBe('•');
    expect(list.items).toHaveLength(2);
    expect((list.items[0][0] as { text: string }).text).toBe('English');
  });

  it('maps personal info to a keyValueGrid of only populated fields', () => {
    const model = buildExecutiveModel(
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
      appearance,
    );
    const grid = model.sections.find((s) => s.key === 'profile')!.blocks[0] as KeyValueGridNode;
    expect(grid.type).toBe('keyValueGrid');
    expect(grid.rows).toEqual([
      { label: "Father's Name", value: 'Karim' },
      { label: 'Nationality', value: 'Bangladeshi' },
    ]);
  });

  it('joins certifications into a single bold-labelled bullet', () => {
    const model = buildExecutiveModel(
      makeResumeData({ certifications: [{ id: 'c1', name: 'PMP' }, { id: 'c2', name: 'AWS' }] }),
      appearance,
    );
    const list = model.sections.find((s) => s.key === 'certifications')!.blocks[0] as BulletListNode;
    const [label, value] = list.items[0];
    expect(isTextRun(label) && label.weight).toBe('bold');
    expect(isTextRun(value) && value.text).toBe('PMP, AWS');
  });
});
