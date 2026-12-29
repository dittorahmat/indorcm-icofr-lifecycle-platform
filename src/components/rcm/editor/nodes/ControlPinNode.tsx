import React, { memo } from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ControlPinNodeData {
  label?: string;
  stepRef?: string;
  regulatoryPairs?: Array<{
    riskDescription?: string;
    controlDescription?: string;
    controlId?: string;
  }>;
  riskCount?: number;
  controlCount?: number;
  isLocked?: boolean;
}

export interface ControlPinNodeProps {
  id: string;
  data: ControlPinNodeData;
  selected?: boolean;
}

export const ControlPinNode: React.FC<ControlPinNodeProps> = memo(({ data, selected }) => {
  const pairCount = Array.isArray(data?.regulatoryPairs) ? data.regulatoryPairs.length : 0;
  const controlCount = pairCount > 0 ? pairCount : (data?.controlCount ?? 0);
  const isLinked = controlCount > 0;
  const badgeText = data?.stepRef?.trim() || (isLinked ? String(controlCount) : '?');
  const pinLabel = [
    data?.stepRef ? `Ref ${data.stepRef}` : null,
    data?.label || 'Control Pin',
    isLinked ? `(${controlCount})` : '(unlinked)',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={pinLabel}
      title={pinLabel}
      className={cn(
        'inline-flex h-7 min-w-[44px] items-center justify-center gap-1 rounded-full border px-2 text-xs font-semibold shadow-sm transition-transform select-none',
        isLinked
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-amber-500 bg-background text-foreground',
        selected && 'ring-2 ring-ring ring-offset-2 ring-offset-background scale-105',
      )}
    >
      {isLinked ? (
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
      )}
      <span className="leading-none">{badgeText}</span>
    </div>
  );
});

ControlPinNode.displayName = 'ControlPinNode';
