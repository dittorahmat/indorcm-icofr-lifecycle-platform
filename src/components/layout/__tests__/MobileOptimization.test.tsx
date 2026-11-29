import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '../PageHeader';
import { MobileDesktopBanner } from '../MobileDesktopBanner';

vi.mock('@/components/ui/sidebar', () => ({
  SidebarTrigger: ({ className }: { className?: string }) => (
    <button type="button" data-testid="sidebar-trigger" className={className} />
  ),
}));

describe('Mobile Optimization Locks', () => {
  it('TabsList uses justify-start on mobile and TabsTrigger uses shrink-0', () => {
    const { container } = render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
        </TabsList>
      </Tabs>
    );
    const list = container.querySelector('[role="tablist"]');
    const trigger = container.querySelector('[role="tab"]');
    expect(list?.className).toContain('justify-start');
    expect(list?.className).toContain('sm:justify-center');
    expect(trigger?.className).toContain('shrink-0');
  });

  it('PageHeader wraps action children and breaks description words on mobile', () => {
    render(
      <PageHeader title="Test Title" description="Long description text">
        <button type="button">Action</button>
      </PageHeader>
    );
    const desc = screen.getByText('Long description text');
    expect(desc.className).toContain('break-words');
    expect(desc.className).not.toContain('line-clamp-1');

    const actionWrapper = screen.getByRole('button', { name: 'Action' }).parentElement;
    expect(actionWrapper?.className).toContain('flex-wrap');
    expect(actionWrapper?.className).not.toContain('flex-nowrap');
  });

  it('MobileDesktopBanner renders nothing so mobile remains editable', () => {
    const { container } = render(<MobileDesktopBanner recordCount={5} />);
    expect(container.firstChild).toBeNull();
  });
});
