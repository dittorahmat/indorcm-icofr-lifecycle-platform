import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageHeader } from '../PageHeader';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ScopingHeaderBanner } from '@/pages/scoping/components/ScopingHeaderBanner';

describe('Typography Display & KPI Scale Lock (#237, #238, #239)', () => {
  it('PageHeader title uses compact text-lg sm:text-xl without text-2xl', () => {
    render(
      <SidebarProvider>
        <PageHeader title="Significant Account Identification" />
      </SidebarProvider>
    );
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.className).toContain('text-lg');
    expect(heading.className).toContain('sm:text-xl');
    expect(heading.className).not.toContain('text-2xl');
  });

  it('ScopingHeaderBanner title uses text-base sm:text-lg without text-xl/text-2xl', () => {
    render(<ScopingHeaderBanner workingYear="2027" activeSnapshotFilename="Demo.xlsx" />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.className).toContain('text-base');
    expect(heading.className).toContain('sm:text-lg');
    expect(heading.className).not.toContain('lg:text-xl');
    expect(heading.className).not.toContain('text-2xl');
  });
});
