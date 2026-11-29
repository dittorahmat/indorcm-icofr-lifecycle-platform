import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, Save, Loader2, Printer, Download } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useTranslation } from 'react-i18next';

interface RCMPageHeaderProps {
  title: string;
  subtitle: string;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSave?: () => void;
  isSaving?: boolean;
  onRefresh?: () => void;
  onPrint?: () => void;
  onExport?: () => void;
  exportLabel?: string;
  metadata?: { label: string; value: string }[];
  children?: React.ReactNode;
}

export function RCMPageHeader({ 
  title, 
  subtitle, 
  searchTerm, 
  onSearchChange, 
  onSave, 
  isSaving, 
  onRefresh,
  onPrint,
  onExport,
  exportLabel = "Export Excel",
  metadata,
  children
}: RCMPageHeaderProps) {
  const { t } = useTranslation('rcm');
  return (
    <div className="p-3 sm:p-3.5 pb-2 space-y-2.5 shrink-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 z-10 print:hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 flex-wrap min-w-0 max-w-full">
        <div className="flex items-center gap-2 min-w-[200px] max-w-full flex-1">
          <SidebarTrigger className="hidden md:flex h-10 w-10 sm:h-9 sm:w-9 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 text-slate-700 dark:text-slate-300 shrink-0 rounded-md" />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-none truncate min-w-0">{title}</h1>
            <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mt-0.5 truncate min-w-0">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 max-w-full sm:max-w-[58%] flex-nowrap sm:flex-wrap sm:justify-end overflow-x-auto sm:overflow-visible touch-pan-x overscroll-x-contain pb-1 sm:pb-0">
          {children}
          {onExport && (
            <Button 
              variant="outline" 
              size="xs" 
              onClick={onExport} 
              className="bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 border-emerald-300 h-9 sm:h-7 min-h-[44px] sm:min-h-0 text-xs font-bold shadow-sm"
            >
              <Download className="h-3.5 w-3.5 sm:h-3 sm:w-3 mr-1.5 text-emerald-600" /> {exportLabel}
            </Button>
          )}
          {onPrint && (
            <Button variant="outline" size="xs" onClick={onPrint} className="bg-white h-9 sm:h-7 min-h-[44px] sm:min-h-0 text-xs font-bold text-slate-600 border-slate-200">
              <Printer className="h-3.5 w-3.5 sm:h-3 sm:w-3 mr-1.5" /> {t('actions.print')}
            </Button>
          )}
          {onRefresh && (
            <Button variant="outline" size="xs" onClick={onRefresh} className="bg-white h-9 sm:h-7 min-h-[44px] sm:min-h-0 text-xs font-bold">
              <Filter className="h-3.5 w-3.5 sm:h-3 sm:w-3 mr-1.5" /> {t('actions.refresh')}
            </Button>
          )}
          {onSave && (
            <Button onClick={onSave} disabled={isSaving} size="xs" className="bg-indigo-600 hover:bg-indigo-700 shadow-md h-11 sm:h-7 min-h-[44px] sm:min-h-0 text-xs font-bold px-4 justify-center">
              {isSaving ? <Loader2 className="h-3 w-3 mr-1.5 animate-spin" /> : <Save className="h-3 w-3 mr-1.5" />}
              {t('actions.save')}
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder={t('actions.search_matrix')}
            className="pl-8 bg-white border-slate-200 h-10 sm:h-8 min-h-[44px] sm:min-h-0 text-base sm:text-xs font-medium"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        {metadata && (
          <div className="flex flex-wrap gap-3 sm:gap-4 items-center bg-slate-100/50 px-3 py-2 sm:py-1 rounded-lg border border-slate-200 w-full sm:w-auto">
            {metadata.map((item, idx) => (
              <React.Fragment key={idx}>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-black uppercase tracking-wider leading-none">{item.label}</p>
                  <p className="text-xs font-bold text-slate-700">{item.value}</p>
                </div>
                {idx < metadata.length - 1 && <div className="w-px h-4 bg-slate-300" />}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

