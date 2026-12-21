import React from 'react';
import type { TFunction } from 'i18next';
import { RCMControlMapping } from '@shared/types';
import { Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RCMColumnGroup } from '@/components/rcm/RCMTable';
import { RCM_NARRATIVE_WIDTHS } from '@/components/rcm/rcm-column-widths';
import { BooleanIndicator } from '@/components/rcm/BooleanIndicator';
import type { RcmMatrixDescriptor } from './RcmMatrixPage';
import { getDefaultRcmSignoffs } from '@/lib/rcm-excel-export';

export interface RCMITGCItem extends RCMControlMapping {
  mappingId: string; processName: string; bpmCode?: string; fsliName: string; noGL: string; subProcessName: string;
  riskDescription: string; controlCode: string; baseControlName: string; baseControlDescription: string;
  mappedControlName?: string; mappedControlDescription?: string; companyName: string; locationCode: string;
  automatedSubNature?: string | null;
}

export function buildItgcColumnGroups(ctx:{t:TFunction;onEdit:(r:RCMITGCItem)=>void}): RCMColumnGroup[] { const {t,onEdit}=ctx; return [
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
        { id: 'no', header: 'No', width: '50px', className: 'text-center font-mono text-xs text-muted-foreground font-medium', render: (_, idx) => idx + 1 },
        { 
          id: 'process_info', 
          header: t('matrix.process_info'), 
          width: RCM_NARRATIVE_WIDTHS.processInfo, 
          className: 'text-xs text-foreground',
          render: (row) => (
            <div className="flex flex-col gap-0.5 leading-snug">
              <span className="font-mono text-xs font-semibold text-muted-foreground">
                {row.fsliName} {row.bpmCode && `[${row.bpmCode}]`}
              </span>
              <span className="line-clamp-2 text-xs text-foreground font-medium">{row.noGL} - {row.processName}</span>
            </div>
          )
        },
        { id: 'sub_process', header: t('matrix.sub_process'), accessorKey: 'subProcessName', width: RCM_NARRATIVE_WIDTHS.subProcess, className: 'text-xs text-foreground font-medium' },
      ]
    },
    {
      title: t('matrix.groups.risk'),
      columns: [
        { id: 'company', header: t('matrix.company'), accessorKey: 'companyName', width: '140px', className: 'text-xs text-foreground font-normal' },
        { id: 'location', header: t('matrix.location'), accessorKey: 'locationCode', width: '110px', className: 'text-xs text-muted-foreground font-mono text-center font-medium' },
        { id: 'risk_desc', header: t('matrix.risk_description'), accessorKey: 'riskDescription', width: RCM_NARRATIVE_WIDTHS.riskDesc, className: 'text-xs text-foreground font-normal leading-relaxed' },
      ]
    },
    {
      title: t('matrix.groups.control'),
      columns: [
        { id: 'control_ref', header: t('matrix.control_ref'), accessorKey: 'controlCode', width: '130px', className: 'font-mono text-xs font-semibold text-muted-foreground' },
        { id: 'control_name', header: t('matrix.control_name'), accessorKey: 'mappedControlName', width: RCM_NARRATIVE_WIDTHS.controlName, className: 'text-xs text-foreground font-medium leading-snug' },
        { id: 'control_desc', header: t('matrix.control_description'), accessorKey: 'mappedControlDescription', width: RCM_NARRATIVE_WIDTHS.controlDesc, className: 'text-xs text-muted-foreground font-normal leading-relaxed' },
        { id: 'docs', header: t('matrix.supporting_docs'), accessorKey: 'supportingDocs', width: RCM_NARRATIVE_WIDTHS.supportingDocs, className: 'text-xs text-muted-foreground font-normal' },
        { 
          id: 'is_key', 
          header: t('matrix.is_key_control'), 
          width: '90px', 
          align: 'center',
          className: 'text-center text-xs font-mono',
          render: (row) => (
            <BooleanIndicator value={row.isKeyControl} tone="primary" />
          )
        },
      ]
    },
    {
      title: t('matrix.groups.metadata'),
      columns: [
        { id: 'type', header: t('matrix.type'), accessorKey: 'controlType', width: '120px', className: 'text-xs text-foreground font-normal text-center' },
        { id: 'nature', header: t('matrix.nature'), accessorKey: 'controlNature', width: '120px', className: 'text-xs text-foreground font-normal text-center' },
        { id: 'auto_type', header: t('matrix.automated_type'), accessorKey: 'automatedSubNature', width: '180px', className: 'text-xs text-foreground font-normal text-center' },
        { id: 'frequency', header: t('matrix.frequency'), accessorKey: 'frequency', width: '130px', className: 'text-xs text-foreground font-normal text-center' },
        { id: 'app', header: t('matrix.supporting_app'), accessorKey: 'supportingApp', width: '160px', className: 'text-xs text-foreground font-normal text-center' },
        { id: 'function', header: t('matrix.executing_function'), accessorKey: 'executingFunction', width: '180px', className: 'text-xs text-foreground font-normal' },
        { id: 'role', header: t('matrix.executor_role'), accessorKey: 'executorRole', width: '160px', className: 'text-xs text-foreground font-normal' },
        { id: 'period', header: t('matrix.effective_period'), accessorKey: 'effectivePeriod', width: '130px', className: 'text-center text-xs font-semibold text-primary' },
      ]
    }
  ];; }
export const itgcMatrixDescriptor: RcmMatrixDescriptor<RCMITGCItem> = {
  tier: 'ITGC', titleKey: 'rcm:matrix.title_itgc', subtitleKey: 'rcm:matrix.subtitle_itgc', matrixType: 'ITGC', minWidth: '3560px',
  showRollover: false, initialFlavor: 'ITGC',
  searchFields: [i => i.processName, i => i.riskDescription, i => i.mappedControlName || i.baseControlName],
  buildColumns: ctx => buildItgcColumnGroups(ctx),
  exportFilename: y => 'RCM_ITGC_Matrix_' + y + '_' + new Date().toISOString().split('T')[0] + '.xlsx',
  signoffs: () => getDefaultRcmSignoffs('ITGC'),
  companyName: items => items[0]?.companyName || '',
  metadata: (items, t) => [{ label: t('matrix.company'), value: items[0]?.companyName || 'N/A' }, { label: t('matrix.location'), value: items[0]?.locationCode || 'N/A' }],
};
