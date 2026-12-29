import { useTranslation } from 'react-i18next';
import type {
  ApprovalMode,
  ApprovalPolicyConfig,
  ESignatureProviderType,
} from '../../../../shared/types/esignature';

export interface ApprovalModeSettingsProps {
  policy: ApprovalPolicyConfig;
  onChange: (next: ApprovalPolicyConfig) => void;
  overrideDocType?: string;
}

export function ApprovalModeSettings({
  policy,
  onChange,
  overrideDocType = 'dod_lampiran_10',
}: ApprovalModeSettingsProps) {
  const { t } = useTranslation(['reports']);
  const currentOverride = policy.overrides?.[overrideDocType];

  const handleModeChange = (mode: ApprovalMode) => {
    onChange({ ...policy, defaultMode: mode });
  };

  const handleProviderChange = (provider: Exclude<ESignatureProviderType, 'none'>) => {
    onChange({ ...policy, defaultProvider: provider });
  };

  const handleOverrideChange = (value: string) => {
    const nextOverrides = { ...(policy.overrides ?? {}) };
    if (value === 'inherit') {
      delete nextOverrides[overrideDocType];
    } else if (value === 'built_in') {
      nextOverrides[overrideDocType] = { mode: 'built_in' };
    } else if (value === 'mock' || value === 'bsre') {
      nextOverrides[overrideDocType] = { mode: 'esignature', provider: value };
    }
    onChange({ ...policy, overrides: nextOverrides });
  };

  const overrideSelectValue = !currentOverride
    ? 'inherit'
    : currentOverride.mode === 'built_in'
      ? 'built_in'
      : (currentOverride.provider ?? policy.defaultProvider);

  return (
    <div className="border border-border rounded-lg p-4 bg-card space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground">{t('approvalMode.title')}</h3>
        <p className="text-xs text-muted-foreground">{t('approvalMode.defaultLabel')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={t('approvalMode.title')}>
        <button
          type="button"
          role="radio"
          aria-checked={policy.defaultMode === 'built_in'}
          onClick={() => handleModeChange('built_in')}
          className={`text-left rounded-md border p-3 transition-colors min-h-[44px] ${
            policy.defaultMode === 'built_in'
              ? 'border-primary bg-primary/5'
              : 'border-border bg-background hover:bg-muted/50'
          }`}
        >
          <div className="text-xs font-semibold text-foreground">{t('approvalMode.builtIn')}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{t('approvalMode.builtInDesc')}</div>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={policy.defaultMode === 'esignature'}
          onClick={() => handleModeChange('esignature')}
          className={`text-left rounded-md border p-3 transition-colors min-h-[44px] ${
            policy.defaultMode === 'esignature'
              ? 'border-primary bg-primary/5'
              : 'border-border bg-background hover:bg-muted/50'
          }`}
        >
          <div className="text-xs font-semibold text-foreground">{t('approvalMode.eSignature')}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{t('approvalMode.eSignatureDesc')}</div>
        </button>
      </div>

      {policy.defaultMode === 'esignature' && (
        <div className="space-y-1">
          <label htmlFor="esignature-provider-select" className="text-xs font-medium text-foreground">
            {t('approvalMode.providerLabel')}
          </label>
          <select
            id="esignature-provider-select"
            value={policy.defaultProvider}
            onChange={(e) => handleProviderChange(e.target.value === 'bsre' ? 'bsre' : 'mock')}
            className="w-full h-11 min-h-[44px] sm:h-9 sm:min-h-0 rounded-md border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="mock">{t('approvalMode.providerMock')}</option>
            <option value="bsre">{t('approvalMode.providerBsre')}</option>
          </select>
        </div>
      )}

      <div className="space-y-1 pt-2 border-t border-border">
        <label htmlFor="approval-override-select" className="text-xs font-medium text-foreground">
          {t('approvalMode.overrideLabel')}
        </label>
        <select
          id="approval-override-select"
          value={overrideSelectValue}
          onChange={(e) => handleOverrideChange(e.target.value)}
          className="w-full h-11 min-h-[44px] sm:h-9 sm:min-h-0 rounded-md border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="inherit">{t('approvalMode.overrideInherit')}</option>
          <option value="built_in">{t('approvalMode.builtIn')}</option>
          <option value="mock">{t('approvalMode.providerMock')}</option>
          <option value="bsre">{t('approvalMode.providerBsre')}</option>
        </select>
      </div>
    </div>
  );
}
