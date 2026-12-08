import React, { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BPM_NODE_REGISTRY } from '@shared/bpm-node-registry';
import type { BpmNodeType } from '@shared/bpm-node-types';
import { EightConnectionHandles, NodeTooltip } from './BaseNodeComponents';
import { getNodeStyles } from './node-style-utils';

const UML_ERD_SVG: Record<string, () => React.ReactNode> = {
  'uml-actor': () => (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="40" cy="18" r="10" />
      <line x1="40" y1="28" x2="40" y2="56" />
      <line x1="20" y1="38" x2="60" y2="38" />
      <line x1="40" y1="56" x2="24" y2="76" />
      <line x1="40" y1="56" x2="56" y2="76" />
    </g>
  ),
  'uml-use-case': () => (
    <ellipse cx="75" cy="36" rx="72" ry="33" fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2" />
  ),
  'uml-class': () => (
    <g fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="156" height="96" />
      <line x1="2" y1="28" x2="158" y2="28" />
      <line x1="2" y1="62" x2="158" y2="62" />
    </g>
  ),
  'uml-lifeline': () => (
    <g fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2">
      <rect x="20" y="2" width="80" height="32" />
      <line x1="60" y1="34" x2="60" y2="128" strokeDasharray="5 4" />
    </g>
  ),
  'uml-state': () => (
    <rect x="2" y="2" width="136" height="62" rx="16" ry="16" fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2" />
  ),
  'erd-entity': () => (
    <rect x="2" y="2" width="136" height="62" fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2" />
  ),
  'erd-weak-entity': () => (
    <g fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="136" height="62" />
      <rect x="7" y="7" width="126" height="52" />
    </g>
  ),
  'erd-attribute': () => (
    <ellipse cx="65" cy="32" rx="62" ry="29" fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2" />
  ),
  'erd-relationship': () => (
    <polygon points="65,3 127,44 65,85 3,44" fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2" />
  ),
  'erd-table': () => (
    <g fill="var(--card, #fff)" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="166" height="106" />
      <line x1="2" y1="28" x2="168" y2="28" />
      <line x1="48" y1="28" x2="48" y2="108" />
    </g>
  ),
};

const VIEWBOX_BY_TYPE: Record<string, string> = {
  'uml-actor': '0 0 80 84',
  'uml-use-case': '0 0 150 72',
  'uml-class': '0 0 160 100',
  'uml-lifeline': '0 0 120 132',
  'uml-state': '0 0 140 66',
  'erd-entity': '0 0 140 66',
  'erd-weak-entity': '0 0 140 66',
  'erd-attribute': '0 0 130 64',
  'erd-relationship': '0 0 130 88',
  'erd-table': '0 0 170 110',
};

export const UmlErdShapeNode = memo(({ data, selected, type = 'uml-class' }: NodeProps) => {
  const defaultWidth = BPM_NODE_REGISTRY[type as BpmNodeType]?.dimensions.width ?? 140;
  const { style, fontClass } = getNodeStyles(data, defaultWidth);
  const renderSvg = UML_ERD_SVG[type] ?? UML_ERD_SVG['erd-entity'];
  const viewBox = VIEWBOX_BY_TYPE[type] ?? '0 0 140 66';

  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        className={cn(
          'group relative flex min-h-[60px] items-center justify-center text-foreground transition-all',
          selected && 'ring-2 ring-primary ring-offset-1 rounded-sm',
        )}
        style={style}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <svg viewBox={viewBox} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          {renderSvg()}
        </svg>
        {data.isLocked && (
          <Lock className="absolute right-1.5 top-1.5 h-3 w-3 text-muted-foreground" />
        )}
        <span className={cn('pointer-events-none absolute inset-x-2 text-center text-xs font-medium leading-tight break-words', fontClass)}>
          {data.label}
        </span>
      </div>
    </NodeTooltip>
  );
});
UmlErdShapeNode.displayName = 'UmlErdShapeNode';
