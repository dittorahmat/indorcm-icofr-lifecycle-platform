import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ScanText, ImagePlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface BpmImportMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectOcr: () => void;
  onSelectAsIsImage: (file: File) => void;
  isUploading?: boolean;
}

export const BpmImportMethodDialog: React.FC<BpmImportMethodDialogProps> = ({
  open,
  onOpenChange,
  onSelectOcr,
  onSelectAsIsImage,
  isUploading = false,
}) => {
  const { t } = useTranslation('bpm');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectAsIsImage(file);
      e.target.value = '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('overlay.importDialog.title')}</DialogTitle>
          <DialogDescription>{t('overlay.importDialog.description')}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => {
              onOpenChange(false);
              onSelectOcr();
            }}
            className="flex min-h-[44px] flex-col items-start gap-2 rounded-lg border border-border bg-card p-4 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted text-foreground">
              <ScanText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-foreground">
                {t('overlay.importDialog.ocrTitle')}
              </div>
              <p className="text-xs text-muted-foreground">
                {t('overlay.importDialog.ocrDescription')}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] flex-col items-start gap-2 rounded-lg border border-primary/50 bg-card p-4 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-foreground">
                {t('overlay.importDialog.asIsTitle')}
              </div>
              <p className="text-xs text-muted-foreground">
                {t('overlay.importDialog.asIsDescription')}
              </p>
            </div>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleFileChange}
          aria-label={t('overlay.importDialog.fileInputLabel')}
        />
      </DialogContent>
    </Dialog>
  );
};
