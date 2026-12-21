import React from 'react';
import type { TFunction } from 'i18next';
import { AppLayout } from '@/components/layout/AppLayout';
import { FileUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { RCMPageHeader } from '@/components/rcm/RCMPageHeader';
import { RCMTable, RCMColumnGroup } from '@/components/rcm/RCMTable';
import { RCMEditDialog } from '@/components/rcm/RCMEditDialog';
import { useBpmNodesForRcmImport } from '@/components/rcm/import/useBpmNodesForRcmImport';
import { RCMImportWizardModal } from '@/components/rcm/import/RCMImportWizardModal';
import { useFiscalYearStore } from '@/store/useFiscalYearStore';
import { RolloverPrompt } from '@/components/layout/RolloverPrompt';
import { RolloverCard } from '@/components/layout/RolloverCard';
import { exportRCMToExcel, type RegulatorySignoffItem } from '@/lib/rcm-excel-export';
import { DataTablePagination } from '@/components/common/DataTablePagination';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useRcmMatrixLifecycle, RcmTier } from './hooks/useRcmMatrixLifecycle';
import { filterMatrixItems } from './rcm-matrix-search';

export interface RcmMatrixDescriptor<T> {
  tier: RcmTier;
  titleKey: string;
  subtitleKey: string;
  matrixType: 'TLC' | 'ELC' | 'ITGC';
  minWidth?: string;
  searchFields: Array<(item: T) => string | undefined>;
  buildColumns: (ctx: {
    t: TFunction;
    onEdit: (row: T) => void;
  }) => RCMColumnGroup[];
  exportFilename: (workingYear: string) => string;
  signoffs: () => RegulatorySignoffItem[];
  metadata: (items: T[], t: TFunction) => Array<{ label: string; value: string }>;
  companyName: (items: T[]) => string;
  initialFlavor?: 'ELC' | 'ITGC';
  showRollover?: boolean;
}

interface Props<T> {
  descriptor: RcmMatrixDescriptor<T>;
  embedded?: boolean;
  filterBpmId?: string;
  workingYearOverride?: string;
  noGLFilter?: string;
  transformItems?: (items: T[]) => T[];
}

export function RcmMatrixPage<T>({ descriptor, embedded = false, filterBpmId, workingYearOverride, noGLFilter, transformItems }: Props<T>) {
  const { t } = useTranslation(['rcm', 'common', 'bpm']);
  const { workingYear: globalYear } = useFiscalYearStore();
  const workingYear = workingYearOverride || globalYear;
  const {
    searchTerm, setSearchTerm, editingItem, setEditingItem,
    isRolloverOpen, setIsRolloverOpen, isImportModalOpen, setIsImportModalOpen,
    data: matrixData, isLoading, refresh, saveMutation, rolloverMutation,
  } = useRcmMatrixLifecycle<T>({ tier: descriptor.tier, workingYear, filterBpmId, noGLFilter });

  const bpmNodesForYear = useBpmNodesForRcmImport(workingYear, isImportModalOpen);
  const rawItems = React.useMemo(() => matrixData?.items || [], [matrixData]);
  const items = React.useMemo(() => (transformItems ? transformItems(rawItems) : rawItems), [rawItems, transformItems]);
  const filteredItems = React.useMemo(
    () => filterMatrixItems(items, searchTerm, descriptor.searchFields),
    [items, searchTerm, descriptor],
  );
  const pagination = useClientPagination(filteredItems, { initialPageSize: 10, resetDeps: [searchTerm, filteredItems.length] });

  const columnGroups = descriptor.buildColumns({ t, onEdit: (row: T) => setEditingItem(row) });

  const content = (
    <div className="flex flex-col min-w-0 max-w-full w-full flex-1 min-h-0 overflow-hidden">
      {!embedded && (
        <RCMPageHeader
          title={t(descriptor.titleKey)}
          subtitle={t(descriptor.subtitleKey)}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onRefresh={refresh}
          onExport={() => exportRCMToExcel(filteredItems, {
            matrixType: descriptor.matrixType,
            filename: descriptor.exportFilename(workingYear),
            identityLines: [
              descriptor.companyName(items) || 'BUMN Holding',
              `Tahun Fiskal: ${workingYear}`,
              `Tanggal Ekspor: ${new Date().toISOString().split('T')[0]}`,
            ],
            signoffs: descriptor.signoffs(),
          })}
          exportLabel={t('rcm:actions.export_excel', 'Export Excel')}
          metadata={descriptor.metadata(items, t)}
        >
          <Button variant="outline" size="xs" onClick={() => setIsImportModalOpen(true)}
            className="bg-primary/10 hover:bg-primary/20 text-primary border-primary/30 h-9 sm:h-7 min-h-[44px] sm:min-h-0 text-xs font-bold shadow-sm">
            <FileUp className="h-3.5 w-3.5 sm:h-3 sm:w-3 mr-1.5 text-primary" />
            {t('rcm:actions.import_rcm', { defaultValue: 'Import RCM' })}
          </Button>
        </RCMPageHeader>
      )}
      {descriptor.showRollover !== false && items.length === 0 && !isLoading && (
        <RolloverCard workingYear={workingYear} onOpen={() => setIsRolloverOpen(true)} className="mx-6 mt-6" />
      )}
      <RCMTable groups={columnGroups} data={pagination.pagedItems} isLoading={isLoading}
        minWidth={descriptor.minWidth} disablePagination />
      {pagination.totalItems > 0 && (
        <div data-testid="rcm-matrix-pagination" className="border-t border-border">
          <DataTablePagination page={pagination.page} pageSize={pagination.pageSize}
            totalItems={pagination.totalItems} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
        </div>
      )}
      <RCMEditDialog open={!!editingItem} onOpenChange={open => !open && setEditingItem(null)}
        data={editingItem} onSave={v => saveMutation.mutate(v)} isSaving={saveMutation.isPending} />
      <RolloverPrompt isOpen={isRolloverOpen} onClose={() => setIsRolloverOpen(false)}
        onConfirm={() => rolloverMutation.mutate({ sourceYear: (parseInt(workingYear) - 1).toString(), targetYear: workingYear })}
        year={workingYear} prevYear={(parseInt(workingYear) - 1).toString()} isLoading={rolloverMutation.isPending} />
      <RCMImportWizardModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)}
        workingYear={workingYear} bpmNodes={bpmNodesForYear} initialFlavor={descriptor.initialFlavor} onSuccess={() => refresh()} />
    </div>
  );
  if (embedded) return content;
  return <AppLayout container={false} noScroll className="bg-muted/30">{content}</AppLayout>;
}
