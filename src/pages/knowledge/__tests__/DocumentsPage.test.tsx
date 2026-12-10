import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { DocumentsPage } from '../DocumentsPage';

vi.mock('@/components/layout/AppLayout', () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/hooks/use-confirm', () => ({
  useConfirm: () => vi.fn().mockResolvedValue(false),
}));

vi.mock('@/hooks/use-current-role', () => ({
  useCurrentRole: () => 'Admin',
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        'card.searchPlaceholder': 'Search documents...',
        'common:actions.view': 'View',
        'common:actions.download': 'Download',
      };
      return map[key] || key;
    },
  }),
}));

const mockDocs = {
  items: [
    {
      id: 'doc-1',
      title: 'Panduan Penggunaan IndoGRC Pro',
      type: 'internal',
      fileName: 'panduan-indogrc.pdf',
      status: 'ready',
      uploadedAt: '2026-01-01',
    },
    {
      id: 'doc-2',
      title: 'Pedoman SCV v1.0',
      type: 'internal',
      fileName: 'pedoman-scv.pdf',
      status: 'ready',
      uploadedAt: '2026-01-02',
    },
  ],
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  };
}

describe('DocumentsPage search and action titles', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: mockDocs }),
      })
    );
  });

  it('filters documents by search query and renders localized View/Download titles', async () => {
    const Wrapper = createWrapper();
    render(<DocumentsPage />, { wrapper: Wrapper });

    expect(await screen.findByText('Panduan Penggunaan IndoGRC Pro')).toBeTruthy();
    expect(screen.getByText('Pedoman SCV v1.0')).toBeTruthy();

    expect(screen.getAllByTitle('View').length).toBe(2);
    expect(screen.getAllByTitle('Download').length).toBe(2);

    const searchInput = screen.getByPlaceholderText('Search documents...');
    fireEvent.change(searchInput, { target: { value: 'IndoGRC' } });

    expect(screen.getByText('Panduan Penggunaan IndoGRC Pro')).toBeTruthy();
    expect(screen.queryByText('Pedoman SCV v1.0')).toBeNull();
  });
});
