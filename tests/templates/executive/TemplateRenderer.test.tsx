/**
 * Demonstration component test for TemplateRenderer.
 *
 * Verifies the registry-driven render path: given a template id and a minimal
 * ResumeData fixture, TemplateRenderer resolves the definition, runs the
 * preview provider, and renders the template's DOM. This is the thin end of
 * the eventual adapters/preview suite (M2.3) — it proves the harness can
 * render a real template in jsdom from a typed fixture.
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TemplateRenderer } from '@/templates/TemplateRenderer';
import { makeResumeData, makeAppearance } from '../../utilities/builders';

describe('TemplateRenderer', () => {
  it('renders the candidate name from the provided ResumeData', () => {
    const data = makeResumeData({
      personalInfo: {
        fullName: 'Ada Lovelace',
        address: 'London',
        email: 'ada@example.com',
        phone: '+44 000',
      },
    });

    render(
      <TemplateRenderer
        templateId="executive"
        data={data}
        appearanceSettings={makeAppearance()}
      />,
    );

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  });

  it('renders a section heading for populated experience', () => {
    const data = makeResumeData({
      experience: [
        {
          id: 'e1',
          jobTitle: 'Engineer',
          company: 'Analytical Engines Ltd',
          location: 'London',
          startDate: '2020',
          endDate: '',
          isCurrent: true,
          responsibilities: ['Designed algorithms.'],
          achievements: ['First published program.'],
        },
      ],
    });

    render(
      <TemplateRenderer
        templateId="executive"
        data={data}
        appearanceSettings={makeAppearance()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: /work experience/i }),
    ).toBeInTheDocument();
  });
});
