import React from 'react';
import type { TFunction } from 'i18next';
import { Control } from '@shared/types';
import { Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RCMColumnGroup } from '@/components/rcm/RCMTable';
import { RCM_NARRATIVE_WIDTHS } from '@/components/rcm/rcm-column-widths';
import { BooleanIndicator } from '@/components/rcm/BooleanIndicator';
import type { RcmMatrixDescriptor } from './RcmMatrixPage';
import { getDefaultRcmSignoffs } from '@/lib/rcm-excel-export';

export type ELCItem = Control & { no: number; mappingId: string; companyName: string; mappedControlName: string; mappedControlDescription: string | undefined };
const COSO_PRINCIPLES = Array.from({ length: 17 }, (_, i) => i + 1);

export function buildElcColumnGroups(ctx:{t:TFunction;onEdit:(r:ELCItem)=>void}): RCMColumnGroup[] { const {t,onEdit}=ctx; return [
    {
      title: t('matrix.groups.process'),
      columns: [
        {
          id: 'action',
          header: 'Action',
          width: '60px',
          render: (row) => (
            <Button 
              variant="ghost" 
              size="xs" 
              className="h-7 w-7 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10"
              onClick={() => onEdit(row)}
            >
              <Edit3 className="h-3.5 w-3.5" />
            </Button>
          )
        },
        { id: 'no', header: 'No', accessorKey: 'no', width: '50px', className: 'text-center font-mono text-xs text-muted-foreground font-medium' },
        { id: 'code', header: t('matrix.control_ref'), accessorKey: 'code', width: '110px', className: 'font-mono text-xs font-semibold text-muted-foreground' },
        { id: 'name', header: t('matrix.control_name'), accessorKey: 'name', width: RCM_NARRATIVE_WIDTHS.elcName, className: 'text-xs text-foreground font-medium leading-snug' },
        { id: 'description', header: t('matrix.control_description'), accessorKey: 'description', width: RCM_NARRATIVE_WIDTHS.elcDescription, className: 'text-muted-foreground text-xs font-normal leading-relaxed line-clamp-2' },
      ]
    },
    {
      title: t('matrix.groups.control'),
      columns: [
        { id: 'frequency', header: t('matrix.frequency'), accessorKey: 'frequency', width: '120px', className: 'text-center text-xs text-foreground font-medium' },
        { id: 'supportingDocs', header: t('matrix.supporting_docs'), accessorKey: 'supportingDocs', width: RCM_NARRATIVE_WIDTHS.elcSupportingDocs, className: 'text-xs text-muted-foreground font-normal' },
        { id: 'companyName', header: t('matrix.executing_function'), accessorKey: 'companyName', width: '160px', className: 'text-xs text-foreground font-normal' },
        { id: 'executorRole', header: t('matrix.executor_role'), accessorKey: 'executorRole', width: '160px', className: 'text-xs text-foreground font-normal' },
        { 
          id: 'effectivePeriod', 
          header: t('matrix.effective_period'), 
          width: '100px', 
          className: 'text-center text-xs font-semibold text-primary',
          render: (row) => row.effectiveDate ? new Date(row.effectiveDate).getFullYear() : '-'
        },
      ]
    },
    {
      title: t('matrix.groups.compliance'),
      columns: COSO_PRINCIPLES.map(p => ({
        id: `coso-${p}`,
        header: `${p}`,
        width: '45px',
        className: 'p-0 text-center',
        headerClassName: 'text-center',
        align: 'center',
        tooltip: `Prinsip ${p}: ${t(`matrix.coso_tooltips.p${p}`)}`,
        render: (row) => {
          const isMapped = row.cosoPrinciples?.includes(p);
          return (
            <div className="flex items-center justify-center h-full">
              <BooleanIndicator value={isMapped} className={isMapped ? "text-primary font-semibold" : undefined} />
            </div>
          );
        }
      }))
    }
  ];; }
export const elcMatrixDescriptor: RcmMatrixDescriptor<ELCItem> = {
  tier: 'ELC', titleKey: 'rcm:matrix.title_elc', subtitleKey: 'rcm:matrix.subtitle_elc', matrixType: 'ELC', minWidth: '2445px',
  initialFlavor: 'ELC',
  searchFields: [i => i.name, i => i.description, i => i.companyName, i => i.code],
  buildColumns: ctx => buildElcColumnGroups(ctx),
  exportFilename: y => 'RCM_ELC_Matrix_' + y + '_' + new Date().toISOString().split('T')[0] + '.xlsx',
  signoffs: () => getDefaultRcmSignoffs('ELC'),
  companyName: items => items[0]?.companyName || '',
  metadata: () => [],
};
