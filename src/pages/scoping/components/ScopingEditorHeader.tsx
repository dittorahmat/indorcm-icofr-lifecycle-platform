import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, Save, ShieldCheck, FileSpreadsheet, Settings2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MaterialitySimulation, SimulationStatus } from '@shared/types';
import { resolveSimulationStatus } from '@shared/scoping-simulation-status';
import { cn } from '@/lib/utils';
import { SidebarTrigger } from '@/components/ui/sidebar';

interface ScopingEditorHeaderProps {
  simState: MaterialitySimulation;
  isLocked: boolean;
  onBack: () => void;
  onSave: () => void;
  isSaving: boolean;
  snapshotFilename?: string;
  isParamsOpen?: boolean;
  onToggleParams?: () => void;
}

export function ScopingEditorHeader({
  simState,
  isLocked,
  onBack,
  onSave,
  isSaving,
  snapshotFilename,
  isParamsOpen = false,
  onToggleParams
}: ScopingEditorHeaderProps) {
  const { t } = useTranslation('scoping');

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-start text-slate-900 dark:text-white">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
          <SidebarTrigger className="hidden md:flex h-11 w-11 min-h-[44px] min-w-[44px] text-slate-700 bg-white border border-slate-200 shadow-sm rounded-md shrink-0" />
          {onToggleParams && (
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleParams}
              className={cn(
                "h-11 sm:h-8 min-h-[44px] sm:min-h-0 gap-1.5 text-slate-700 bg-white border border-slate-200 shadow-sm transition-all px-2.5 text-xs font-black uppercase tracking-widest",
                isParamsOpen && "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800"
              )}
            >
              <Settings2 className="h-3.5 w-3.5" />
              {isParamsOpen ? t('params.hide', 'Hide Parameters') : t('params.show', 'Show Parameters')}
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            aria-label={t('common:actions.back', { defaultValue: 'Back' })}
            onClick={onBack}
            className="h-11 w-11 min-h-[44px] min-w-[44px] rounded-md hover:bg-slate-100 transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-display font-bold tracking-tight leading-none truncate min-w-0 max-w-[52vw] sm:max-w-none">{simState.name}</h1>
              <StatusBadge status={resolveSimulationStatus(simState)} />
            </div>
            <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5 mt-0.5 flex-wrap min-w-0">
              <Badge variant="outline" className="bg-indigo-50/50 border-indigo-100 text-indigo-700 font-semibold px-2 py-0 text-xs rounded-md">
                {simState.basis}
              </Badge>
              {simState.materialityJustification?.entityCharacteristics && (
                <Badge variant="outline" className="bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold px-2 py-0 text-xs rounded-md flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  {t('scoping:justification.statusComplete')}
                </Badge>
              )}
              <span className="opacity-40">•</span>
              <span className="flex items-center gap-1 text-xs">
                <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" />
                {snapshotFilename || t('editor.activeSnapshot')}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto shrink-0">
          {!isLocked && (
            <div className="flex gap-2 w-full sm:w-auto">
              <Button 
                variant="outline" 
                onClick={onSave} 
                disabled={isSaving}
                className="h-11 sm:h-8 min-h-[44px] sm:min-h-0 border-slate-200 bg-white hover:bg-slate-50 transition-all text-xs px-3 w-full sm:w-auto justify-center"
              >
                <Save className="h-3.5 w-3.5 mr-1.5 text-slate-500" /> {t('editor.saveDraft')}
              </Button>
            </div>
          )}
          {isLocked && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 text-xs font-bold uppercase tracking-wider shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" /> {t('editor.lockedMessage')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: SimulationStatus }) {
  const { t } = useTranslation('scoping');
  const base = "font-bold uppercase tracking-wider text-xs px-2 py-0.5 border-none shadow-sm";
  
  switch (status) {
    case 'Approved': 
      return <Badge className={cn(base, "bg-emerald-600 text-white")}>{t('status.approved')}</Badge>;
    case 'Pending CFO': 
      return <Badge className={cn(base, "bg-amber-500 text-white")}>{t('status.pendingCfo')}</Badge>;
    case 'Pending Komut': 
      return <Badge className={cn(base, "bg-blue-600 text-white")}>{t('status.pendingKomut')}</Badge>;
    case 'Rejected': 
      return <Badge className={cn(base, "bg-rose-600 text-white")}>{t('status.rejected')}</Badge>;
    case 'Pending Deletion Approval':
      return <Badge className={cn(base, "bg-rose-600 text-white")}>{t('status.pendingDeletion')}</Badge>;
    default: 
      return <Badge className={cn(base, "bg-slate-200 text-slate-600 shadow-none")}>{t('status.draft')}</Badge>;
  }
}
