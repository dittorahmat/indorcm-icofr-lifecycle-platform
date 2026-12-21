import { screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { GLDataGrid } from '../GLDataGrid';
import { GLRow } from '@shared/types';
import { makeMockGLRow } from '@/test/mock-factories';
import { renderWithProviders } from '@/test/render';

const mockRows: GLRow[] = Array.from({ length: 25 }, (_, i) => makeMockGLRow({}, i + 1));

function renderOpenGrid(data: GLRow[]) {
  renderWithProviders(
    <GLDataGrid
      data={data}
      assessmentData={{}}
      omValue={500_000_000}
      pmValue={250_000_000}
      onAssessmentChange={vi.fn()}
    />
  );

  // Expand full table on mobile/jsdom
  const toggleBtn = screen.getByRole('button', { name: /Lihat Tabel Penuh|common:mobile.showFullTable/i });
  fireEvent.click(toggleBtn);
}

const pagedGroupRows: GLRow[] = Array.from({ length: 12 }, (_, i) => {
  const idx = i + 1;
  return makeMockGLRow(
    { id: `fsli-${idx}`, fsliName: `FSLI Group ${String(idx).padStart(2, '0')}`, noGL: `200${idx}` },
    idx
  );
});

describe('GLDataGrid with DataTablePagination', () => {
  it('renders table rows and pagination controls when full table is opened', () => {
    renderOpenGrid(mockRows);

    expect(screen.getByTestId('gl-grid-pagination')).toBeInTheDocument();
    expect(screen.getByText(/Menampilkan/i)).toBeInTheDocument();
  });

  it('navigates page and updates displayed rows', () => {
    renderOpenGrid(pagedGroupRows);

    expect(screen.getByText(/1\s*[-–]\s*10/)).toBeInTheDocument();
    const nextBtn = screen.getByRole('button', { name: /halaman berikutnya/i });
    fireEvent.click(nextBtn);

    expect(screen.getByText(/11\s*[-–]\s*12/)).toBeInTheDocument();
  });

  it('allows navigating between pages back and forth', () => {
    renderOpenGrid(pagedGroupRows);

    expect(screen.getByText(/1\s*[-–]\s*10/)).toBeInTheDocument();
    const nextBtn = screen.getByRole('button', { name: /halaman berikutnya/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/11\s*[-–]\s*12/)).toBeInTheDocument();
    const prevBtn = screen.getByRole('button', { name: /halaman sebelumnya/i });
    fireEvent.click(prevBtn);
    expect(screen.getByText(/1\s*[-–]\s*10/)).toBeInTheDocument();
  });

  it('renders an accessible vertically scrollable table region with max height', () => {
    renderOpenGrid(mockRows);

    const region = screen.getByRole('region', { name: /GL scoping worksheet table|grid\.tableRegionLabel/i });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region.className).toContain('overflow-auto');
    expect(region.className).toContain('max-h-[65vh]');
    expect(region.className).toContain('@container');
    expect(region.className).toContain('focus-visible:ring-1');
  });

  it('keeps expanded child GL rows on the same page as their parent FSLI group', () => {
    const groupedRows: GLRow[] = Array.from({ length: 12 }, (_, i) => {
      const idx = i + 1;
      const fsliName = `FSLI Group ${String(idx).padStart(2, '0')}`;
      return [
        makeMockGLRow({ id: `gl-${idx}-a`, fsliName, noGL: `100${idx}A`, glDesc: `Child A ${idx}` }, idx * 2 - 1),
        makeMockGLRow({ id: `gl-${idx}-b`, fsliName, noGL: `100${idx}B`, glDesc: `Child B ${idx}` }, idx * 2),
      ];
    }).flat();

    renderOpenGrid(groupedRows);

    const lastGroupLabel = screen.getByText('FSLI Group 10');
    const lastGroupRow = lastGroupLabel.closest('tr');
    expect(lastGroupRow).not.toBeNull();
    const expandTrigger = lastGroupRow!.querySelector('button') ?? lastGroupLabel;
    fireEvent.click(expandTrigger);

    // Child GL rows of the 10th FSLI group must remain visible on page 1
    expect(screen.getByText('Child A 10')).toBeInTheDocument();
    expect(screen.getByText('Child B 10')).toBeInTheDocument();
  });
});
