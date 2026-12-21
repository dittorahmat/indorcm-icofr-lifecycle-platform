import React from 'react';
import type { TFunction } from 'i18next';
import { Link } from 'react-router-dom';
import { RCMControlMapping } from '@shared/types';
import { Edit3, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RCMColumnGroup } from '@/components/rcm/RCMTable';
import { RCM_NARRATIVE_WIDTHS } from '@/components/rcm/rcm-column-widths';
import { buildBpmDeepLinkUrl, formatBpmStepLabel } from '@/utils/bpm-link';
import { ASSERTION_CODE, ASSERTION_FIELDS, ASSERTION_TIP, IPO_CODE, IPO_FIELDS, IPO_TIP } from '@shared/assertion-fields';
import { BooleanIndicator } from '@/components/rcm/BooleanIndicator';
import type { RcmMatrixDescriptor } from './RcmMatrixPage';
import { getDefaultRcmSignoffs } from '@/lib/rcm-excel-export';

export interface RCMMatrixItem extends RCMControlMapping {
  mappingId: string; processName: string; bpmCode?: string; parentProcessName?: string; parentBpmCode?: string;
  fsliName: string; noGL: string; subProcessName: string; riskDescription: string; isFraudRelated: boolean;
  riskRating: string; controlCode: string; baseControlName: string; baseControlDescription: string;
  mappedControlName?: string; mappedControlDescription?: string; companyName: string; locationCode: string;
  automatedSubNature?: string | null;
}

export function buildTlcColumnGroups(ctx:{t:TFunction;onEdit:(r:RCMMatrixItem)=>void}): RCMColumnGroup[] { const {t,onEdit}=ctx; return [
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
          header: t('matrix.process_info', 'Proses Bisnis (Parent)'), 
          width: RCM_NARRATIVE_WIDTHS.processInfo, 
          className: 'text-xs text-foreground',
          render: (row) => {
            const displayName = row.parentProcessName || row.processName;
            const code = row.parentBpmCode || row.bpmCode;
          
  return (
              <div className="flex flex-col gap-0.5 leading-snug">
                <span className="font-semibold text-xs text-foreground line-clamp-2">
                  {displayName}
                </span>
                {code && (
                  <span className="font-mono text-xs font-semibold text-primary">
                    [{code}]
                  </span>
                )}
              </div>
            );
          }
        },
        { 
          id: 'sub_process', 
          header: t('matrix.sub_process', 'Sub-Proses (Child)'), 
          width: RCM_NARRATIVE_WIDTHS.subProcess, 
          className: 'text-xs text-foreground font-medium',
          render: (row) => (
            <span className="line-clamp-2 text-xs text-foreground font-medium leading-snug">
              {row.subProcessName || '-'}
            </span>
          )
        },
        {
          id: 'ref_bpm',
          header: t('matrix.ref_bpm', 'Ref Langkah BPM'),
          width: '175px',
          className: 'text-xs text-foreground',
          render: (row) => {
            const hasLink = row.diagramId || row.nodeId;
            if (!hasLink) {
              return <span className="text-muted-foreground font-mono text-xs">-</span>;
            }
            const displayLabel = formatBpmStepLabel(row.nodeId, 'BPM', 15);
            const targetUrl = buildBpmDeepLinkUrl(row.diagramId, row.nodeId);
          
  return (
              <Link
                to={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 max-w-full font-mono text-xs font-semibold text-primary bg-primary/10 border border-primary/30 hover:bg-primary/20 hover:text-primary px-2 py-0.5 rounded transition-colors"
                title={row.nodeId ? `${row.nodeId} — ${t('matrix.open_bpm_step', { defaultValue: 'Buka Simpul BPM di Tab Baru' })}` : t('matrix.open_bpm_step', { defaultValue: 'Buka Simpul BPM di Tab Baru' })}
              >
                <span className="truncate">{displayLabel}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </Link>
            );
          }
        },
      ]
    },
    {
      title: t('matrix.groups.risk'),
      columns: [
        { id: 'company', header: t('matrix.company'), accessorKey: 'companyName', width: '140px', className: 'text-xs text-foreground font-normal' },
        { id: 'location', header: t('matrix.location'), accessorKey: 'locationCode', width: '110px', className: 'text-xs text-muted-foreground font-mono text-center font-medium' },
        { id: 'risk_desc', header: t('matrix.risk_description'), accessorKey: 'riskDescription', width: RCM_NARRATIVE_WIDTHS.riskDesc, className: 'text-xs text-foreground font-normal leading-relaxed' },
        { 
          id: 'fraud', 
          header: 'Fraud', 
          width: '70px', 
          align: 'center',
          className: 'text-center text-xs font-mono',
          render: (row) => (
            <BooleanIndicator value={row.isFraudRelated} tone="danger" />
          )
        },
        { 
          id: 'risk_rating', 
          header: t('matrix.risk_rating'), 
          width: '110px', 
          className: 'text-center text-xs font-medium text-foreground',
          accessorKey: 'riskRating'
        },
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
      title: 'IPO',
      columns: IPO_FIELDS.map((field) => ({
        id: field,
        header: IPO_CODE[field],
        tooltip: t(`bpm:ipo.tooltip.${IPO_TIP[field]}.desc`),
        width: '50px',
        align: 'center' as const,
        className: 'text-center text-xs font-mono text-muted-foreground',
        render: (row) => (
          <BooleanIndicator value={row[field]} />
        ),
      }))
    },
    {
      title: t('matrix.assertions'),
      columns: ASSERTION_FIELDS.map((field) => ({
        id: field,
        header: ASSERTION_CODE[field],
        tooltip: t(`bpm:assertions.tooltip.${ASSERTION_TIP[field]}.desc`),
        width: '50px',
        align: 'center' as const,
        className: 'text-center text-xs font-mono text-muted-foreground',
        render: (row) => (
          <BooleanIndicator value={row[field]} />
        ),
      }))
    },
    {
      title: t('matrix.groups.metadata'),
      columns: [
        { id: 'type', header: t('matrix.type'), accessorKey: 'controlType', width: '160px', className: 'text-xs text-foreground font-normal' },
        { id: 'nature', header: t('matrix.nature'), accessorKey: 'controlNature', width: '180px', className: 'text-xs text-foreground font-normal' },
        { id: 'auto_type', header: t('matrix.automated_type'), accessorKey: 'automatedSubNature', width: '200px', className: 'text-xs text-foreground font-normal' },
        { id: 'frequency', header: t('matrix.frequency'), accessorKey: 'frequency', width: '130px', className: 'text-xs text-foreground font-normal text-center' },
        { id: 'app', header: t('matrix.supporting_app'), accessorKey: 'supportingApp', width: '180px', className: 'text-xs text-foreground font-normal' },
        { id: 'function', header: t('matrix.executing_function'), accessorKey: 'executingFunction', width: '180px', className: 'text-xs text-foreground font-normal' },
        { id: 'role', header: t('matrix.executor_role'), accessorKey: 'executorRole', width: '180px', className: 'text-xs text-foreground font-normal' },
        { id: 'fsli', header: t('matrix.affected_fsli_item'), accessorKey: 'affectedFsliItem', width: '220px', className: 'text-xs text-foreground font-normal' },
        { id: 'period', header: t('matrix.effective_period'), accessorKey: 'effectivePeriod', width: '130px', className: 'text-center text-xs font-semibold text-primary' },
      ]
    }
  ];; }
export const tlcMatrixDescriptor: RcmMatrixDescriptor<RCMMatrixItem> = {
  tier: 'TLC', titleKey: 'rcm:matrix.title_tlc', subtitleKey: 'rcm:matrix.subtitle_tlc', matrixType: 'TLC', minWidth: '4845px',
  searchFields: [i => i.processName, i => i.riskDescription, i => i.mappedControlName || i.baseControlName],
  buildColumns: ctx => buildTlcColumnGroups(ctx),
  exportFilename: y => 'RCM_TLC_Matrix_' + y + '_' + new Date().toISOString().split('T')[0] + '.xlsx',
  signoffs: () => getDefaultRcmSignoffs('TLC'),
  companyName: items => items[0]?.companyName || '',
  metadata: (items, t) => [{ label: t('matrix.company'), value: items[0]?.companyName || 'N/A' }, { label: t('matrix.location'), value: items[0]?.locationCode || 'N/A' }],
};
