import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { strictT } from '@/test/mock-i18n';
import { BpmImportMethodDialog } from './BpmImportMethodDialog';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: strictT }),
}));

describe('BpmImportMethodDialog', () => {
  it('triggers onSelectOcr when choosing the existing OCR option', () => {
    const onSelectOcr = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <BpmImportMethodDialog
        open
        onOpenChange={onOpenChange}
        onSelectOcr={onSelectOcr}
        onSelectAsIsImage={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByText('overlay.importDialog.ocrTitle'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onSelectOcr).toHaveBeenCalledTimes(1);
  });

  it('triggers onSelectAsIsImage when a file is chosen', () => {
    const onSelectAsIsImage = vi.fn();
    render(
      <BpmImportMethodDialog
        open
        onOpenChange={vi.fn()}
        onSelectOcr={vi.fn()}
        onSelectAsIsImage={onSelectAsIsImage}
      />,
    );

    const file = new File(['png-bytes'], 'flow.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('overlay.importDialog.fileInputLabel'), {
      target: { files: [file] },
    });
    expect(onSelectAsIsImage).toHaveBeenCalledWith(file);
  });
});
