import React from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit2, Layers } from 'lucide-react';
import { RISK_RATING_TONE_CLASS, riskRatingTone } from '@/lib/badge-tone';
import { DataTablePagination } from '@/components/common/DataTablePagination';
import { useClientPagination } from '@/hooks/useClientPagination';

export interface RCMColumn {
  id: string;
  header: string;
  accessorKey?: string;
  width: string;
  className?: string;
  headerClassName?: string;
  align?: 'left' | 'center' | 'right';
  tooltip?: string;
  render?: (row: any, index: number) => React.ReactNode;
}

export interface RCMColumnGroup {
  title: string;
  columns: RCMColumn[];
  className?: string;
}

interface RCMTableProps {
  groups: RCMColumnGroup[];
  data: any[];
  isLoading?: boolean;
  onEdit?: (row: any) => void;
  renderGroupRow?: (row: any, index: number, prevRow?: any) => React.ReactNode;
  rowClassName?: (row: any, index: number) => string;
  minWidth?: string;
  disablePagination?: boolean;
}

export function RCMTable({ 
  groups, 
  data, 
  isLoading, 
  onEdit, 
  renderGroupRow,
  rowClassName,
  minWidth = "2000px",
  disablePagination = false,
}: RCMTableProps) {
  const { t } = useTranslation(['rcm', 'common']);

  const {
    page,
    pageSize,
    totalItems,
    pagedItems: pagedData,
    setPage,
    setPageSize,
  } = useClientPagination(data, {
    initialPageSize: 10,
    resetDeps: [data.length],
  });
  const effectivePagedData = disablePagination ? data : pagedData;
  const effectiveTotalItems = disablePagination ? 0 : totalItems;

  const allColumns = groups.flatMap(g => g.columns);

  const getColumnWidth = (col: RCMColumn): string => col.width || '120px';
  const getCellStyle = (col: RCMColumn): React.CSSProperties => {
    const w = getColumnWidth(col);
    return { width: w, minWidth: w };
  };

  const isSmallColumn = (col: RCMColumn): boolean => {
    const widthNum = parseInt(col.width, 10);
    return !Number.isNaN(widthNum) && widthNum <= 60;
  };

  const isCenterAligned = (col: RCMColumn): boolean => {
    if (col.align) return col.align === 'center';
    if (col.headerClassName?.includes('text-center') || col.className?.includes('text-center')) {
      return true;
    }
    const id = col.id.toLowerCase();
    if (
      id === 'no' ||
      id === 'action' ||
      id === 'fraud' ||
      id === 'is_key' ||
      id === 'risk_rating' ||
      id === 'period' ||
      id === 'effectiveperiod' ||
      id === 'location' ||
      id.startsWith('coso-') ||
      id.startsWith('ipo_') ||
      id.startsWith('ast_')
    ) {
      return true;
    }
    return isSmallColumn(col);
  };

  return (
    <TooltipProvider>
      {/* 
          Wrapper div must have overflow-auto and a defined height (via flex-1 min-h-0 in a flex-col parent)
          to enable vertical sticky headers on desktop, and a clean card feed on mobile.
          Uses scrollbar-contrast to provide an always-visible, easily grabbable scrollbar for wide matrices.
      */}
      <div className="mx-3 sm:mx-3.5 min-w-0 max-w-full border bg-slate-50/50 md:bg-white border-slate-300 scrollbar-contrast flex-1 min-h-0 relative overflow-auto touch-pan-x overscroll-x-contain">
        {/* Desktop View: Wide Table with Frozen Sticky Headers (md and up) */}
        <div className="hidden md:block w-full">
          <table 
            className="table-fixed border-separate border-spacing-0 mb-10 w-full"
            style={{ minWidth }}
          >
            <colgroup>
              {allColumns.map((col, cIdx) => (
                <col key={`colgroup-${col.id}-${cIdx}`} style={{ width: getColumnWidth(col) }} />
              ))}
            </colgroup>
            <thead className="z-30">
              {/* Level 1 Header: Groups */}
              <tr className="h-9 bg-slate-50 dark:bg-card text-slate-900 dark:text-foreground sticky top-0 z-30 border-b border-slate-200 dark:border-border">
                {groups.map((group, gIdx) => (
                  <th 
                    key={`group-${gIdx}`}
                    colSpan={group.columns.length}
                    className={cn(
                      "text-center font-bold text-xs border-r border-b border-slate-200 dark:border-border py-1.5 px-3",
                      group.className
                    )}
                  >
                    {group.title}
                  </th>
                ))}
              </tr>

              {/* Level 2 Header: Columns */}
              <tr className="h-11 bg-slate-50 dark:bg-card border-b-2 border-slate-300 dark:border-border sticky top-[36px] z-20">
                {allColumns.map((col, cIdx) => {
                  const center = isCenterAligned(col);
                  const small = isSmallColumn(col);
                  return (
                    <th 
                      key={`col-${col.id}-${cIdx}`}
                      className={cn(
                        "font-bold text-xs px-3 border-r border-slate-200 dark:border-border text-slate-900 dark:text-foreground align-middle bg-slate-50 dark:bg-card",
                        center ? "text-center" : "text-left",
                        small && "px-1.5",
                        col.headerClassName
                      )}
                      style={getCellStyle(col)}
                    >
                      <div className={cn(
                        "flex flex-col gap-1",
                        center ? "items-center justify-center text-center" : "items-start justify-start text-left"
                      )}>
                        {col.tooltip ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className={cn(
                                "cursor-help flex hover:text-indigo-600 transition-colors",
                                center ? "items-center justify-center" : "items-start justify-start"
                              )}>
                                {col.header}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-[300px] bg-slate-900 text-white p-3 border border-slate-700 shadow-xl rounded-lg z-[100]">
                               <div className="text-xs leading-relaxed font-normal normal-case text-left">
                                  {col.tooltip}
                               </div>
                            </TooltipContent>
                          </Tooltip>
                        ) : col.header}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="bg-white">
              {isLoading ? (
                <tr><td colSpan={allColumns.length} className="h-64 text-center font-semibold uppercase text-xs text-slate-400 tracking-wider">Loading matrix data...</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan={allColumns.length} className="h-64 text-center text-xs text-slate-500">No RCM data found.</td></tr>
              ) : effectivePagedData.map((row, idx) => {
                const groupRow = renderGroupRow?.(row, idx, effectivePagedData[idx - 1]);
                const isEven = idx % 2 === 1;
                const rowBg = isEven ? "bg-slate-50/80" : "bg-white";

                return (
                  <React.Fragment key={`${row.mappingId || row.id || 'row'}-${idx}`}>
                    {groupRow}
                    <tr className={cn(
                      "group transition-all border-b-2 border-slate-200 h-11 sm:h-12 relative hover:z-10",
                      rowBg,
                      rowClassName?.(row, idx)
                    )}>
                      {allColumns.map((col, cIdx) => {
                        return (
                          <td 
                            key={`cell-${col.id}-${cIdx}`}
                            className={cn(
                              "px-3 border-r border-slate-100 py-2 text-xs transition-colors duration-200",
                              col.align === 'center' ? "text-center" : col.align === 'right' ? "text-right" : undefined,
                              "group-hover:bg-indigo-50/30 group-hover:border-indigo-100/50",
                              col.className
                            )}
                            style={getCellStyle(col)}
                          >
                            {col.render ? col.render(row, idx) : (row[col.accessorKey as string] || '-')}
                            {/* Row Indicator Accent */}
                            {cIdx === 0 && (
                              <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {effectiveTotalItems > 0 && (
          <div data-testid="rcm-table-pagination" className="border-t border-slate-200">
            <DataTablePagination
              page={page}
              pageSize={pageSize}
              totalItems={totalItems}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}

        {/* Mobile View: Vertical Card Feed (hidden on md and up) */}
        <div className="md:hidden p-3.5 space-y-3 pb-24">
          {isLoading ? (
            <div className="p-8 text-center bg-white rounded-lg border border-slate-200 shadow-sm text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {t('common:status.pending', { defaultValue: 'Loading' })}...
            </div>
          ) : data.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-lg border border-slate-200 shadow-sm text-xs font-medium text-slate-500">
              {t('common:status.noData', { defaultValue: 'Tidak ada data RCM.' })}
            </div>
          ) : (
            effectivePagedData.map((row, idx) => {
              const controlCode = row.controlCode || row.code || '-';
              const controlName = row.mappedControlName || row.baseControlName || row.name || '-';
              const processName = row.subProcessName || row.processName || row.businessProcess || '-';
              const riskDesc = row.riskDescription || row.risk || row.description || '';
              const nature = row.controlNature || row.nature || 'Manual';
              const riskRating = row.riskRating || row.riskLevel || 'Medium';
              const isKey = Boolean(row.isKeyControl || row.isKey);

              return (
                <div 
                  key={`mobile-card-${row.mappingId || row.id || idx}`}
                  className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 space-y-3 transition-shadow hover:shadow-md"
                >
                  {/* Card Header: Code, Badges, and Action Button */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5 flex-wrap">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-900 border border-slate-200">
                          {controlCode}
                        </span>
                        {isKey && (
                          <Badge className="bg-indigo-600 text-white font-semibold text-xs h-5 px-1.5 rounded">
                            Key Control
                          </Badge>
                        )}
                        <Badge 
                          variant="outline"
                          className={cn(
                            "text-xs font-medium h-5 px-1.5 rounded uppercase tracking-wider",
                            RISK_RATING_TONE_CLASS[riskRatingTone(riskRating)]
                          )}
                        >
                          {riskRating}
                        </Badge>
                      </div>
                      <p className="text-xs font-bold text-slate-800 leading-snug line-clamp-2">
                        {controlName}
                      </p>
                    </div>

                    {onEdit && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(row)}
                        aria-label={`Edit ${controlCode}`}
                        className="h-9 min-h-[44px] min-w-[44px] px-2.5 gap-1 shrink-0 text-indigo-600 border-indigo-200 hover:bg-indigo-50 font-bold text-xs"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>
                    )}
                  </div>

                  {/* Card Body: Process and Risk info */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Layers className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="font-medium truncate">{processName}</span>
                    </div>
                    {riskDesc && (
                      <div className="bg-slate-50 p-2.5 rounded border border-slate-100 text-slate-700 leading-relaxed font-normal">
                        <span className="font-semibold text-slate-900 mr-1">{t('matrix.risk', { defaultValue: 'Risiko' })}:</span>
                        {riskDesc}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Metadata (Nature, Frequency, Status) */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs text-slate-500 flex-wrap gap-2">
                    <span className="font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                      {nature}
                    </span>
                    <span className="font-medium text-slate-600">
                      {row.frequency || 'Periodic'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {effectiveTotalItems > 0 && (
          <div className="md:hidden border-t border-slate-200">
            <DataTablePagination
              page={page}
              pageSize={pageSize}
              totalItems={totalItems}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
