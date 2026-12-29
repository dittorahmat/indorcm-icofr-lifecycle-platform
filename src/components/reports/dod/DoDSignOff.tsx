import { useState } from 'react';
import { CheckCircle2, Download, KeyRound, Loader2, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_ESIGNATURE_PROVIDER,
  type ESignatureProviderType,
  type SignatureRequestView,
} from '../../../../shared/types/esignature';

export interface DoDSignOffProps {
  provider?: ESignatureProviderType;
  signatureRequest?: SignatureRequestView | null;
  onSign?: (passphrase: string) => Promise<void> | void;
  onDownloadLatest?: () => void;
  errorMessage?: string | null;
}

export function DoDSignOff({
  provider = DEFAULT_ESIGNATURE_PROVIDER,
  signatureRequest = null,
  onSign,
  onDownloadLatest,
  errorMessage = null,
}: DoDSignOffProps = {}) {
  const { t } = useTranslation(['reports', 'common']);
  const [passphrase, setPassphrase] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignSubmit = async () => {
    if (!onSign || !passphrase.trim()) return;
    setIsSubmitting(true);
    try {
      await onSign(passphrase);
      setPassphrase('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasFailed = signatureRequest?.status === 'failed' || Boolean(errorMessage);
  const isCompleted = signatureRequest?.status === 'completed';

  return (
    <div className="space-y-4 pt-6 max-w-2xl mx-auto print:max-w-full print:pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-border rounded-lg p-4 bg-muted/40 flex flex-col items-center justify-between text-center min-h-[140px] print:bg-transparent">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t('dodReport.signatures.preparerTitle')}
          </span>
          <div className="flex flex-col items-center gap-1 my-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <span className="text-xs font-bold text-foreground">Ketua Tim Audit Internal</span>
            <span className="text-xs text-muted-foreground">{t('dodReport.signatures.preparerRole')}</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            {t('dodReport.signatures.verifiedDigital')}
          </span>
        </div>

        <div className="border border-border rounded-lg p-4 bg-muted/40 flex flex-col items-center justify-between text-center min-h-[140px] print:bg-transparent">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t('dodReport.signatures.approverTitle')}
          </span>
          <div className="flex flex-col items-center gap-1 my-2">
            <CheckCircle2 className="h-6 w-6 text-primary" />
            <span className="text-xs font-bold text-foreground">Ketua Komite Audit</span>
            <span className="text-xs text-muted-foreground">{t('dodReport.signatures.approverRole')}</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            {t('dodReport.signatures.verifiedDigital')}
          </span>
        </div>
      </div>

      {(provider === 'bsre' || provider === 'mock') && (
        <div className="border border-border rounded-lg p-4 bg-card space-y-3 print:hidden">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-primary" />
              {t('esignature.title')}
              {provider === 'mock' && (
                <span className="inline-flex items-center rounded border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                  {t('esignature.mockBadge')}
                </span>
              )}
            </span>
            <span className="text-xs text-muted-foreground">
              {isCompleted
                ? t('esignature.statusCompleted')
                : hasFailed
                  ? t('esignature.statusFailed')
                  : t('esignature.statusPending')}
            </span>
          </div>

          {provider === 'mock' && (
            <p className="text-xs text-muted-foreground">{t('esignature.mockNotice')}</p>
          )}

          {hasFailed && (
            <div role="alert" className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-3 py-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{errorMessage || t('esignature.statusFailed')}</span>
            </div>
          )}

          {!isCompleted && onSign && (
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
              <div className="flex-1 space-y-1">
                <label htmlFor="bsre-passphrase" className="text-xs font-medium text-foreground">
                  {t('esignature.passphraseLabel')}
                </label>
                <input
                  id="bsre-passphrase"
                  type="password"
                  autoComplete="off"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder={t('esignature.passphrasePlaceholder')}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <button
                type="button"
                disabled={isSubmitting || !passphrase.trim()}
                onClick={handleSignSubmit}
                className="h-11 min-h-[44px] sm:h-9 sm:min-h-0 px-4 rounded-md bg-primary text-primary-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {isSubmitting
                  ? t('esignature.signing')
                  : hasFailed
                    ? t('esignature.retryButton')
                    : t('esignature.signButton')}
              </button>
            </div>
          )}

          {onDownloadLatest && (signatureRequest?.snapshots?.length ?? 0) > 0 && (
            <button
              type="button"
              onClick={onDownloadLatest}
              className="h-11 min-h-[44px] sm:h-8 sm:min-h-0 px-3 rounded-md border border-border bg-muted text-foreground text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              {t('esignature.downloadLatest')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
