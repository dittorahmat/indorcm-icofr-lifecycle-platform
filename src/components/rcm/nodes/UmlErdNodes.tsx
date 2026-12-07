import React, { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EightConnectionHandles, NodeTooltip } from './BaseNodeComponents';
import { getNodeStyles } from './node-style-utils';

const UML_ERD_SHAPE_STYLES: Record<string, string> = {
  'uml-actor': 'rounded-md border-dashed',
  'uml-use-case': 'rounded-full',
  'uml-class': 'rounded-none border-t-4',
  'uml-lifeline': 'rounded-none border-b-2 border-dashed',
  'uml-state': 'rounded-xl',
  'erd-entity': 'rounded-none',
  'erd-weak-entity': 'rounded-none ring-2 ring-offset-2 ring-border',
  'erd-attribute': 'rounded-full',
  'erd-relationship': 'rounded-sm border-2',
  'erd-table': 'rounded-sm border-t-4',
};

export const UmlErdShapeNode = memo(({ data, selected, type = 'uml-class' }: NodeProps) => {
  const { style, fontClass } = getNodeStyles(data, 140);
  const shapeClass = UML_ERD_SHAPE_STYLES[type] ?? 'rounded-md';

  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        className={cn(
          'group relative flex min-h-[56px] min-w-[100px] items-center justify-center border border-border bg-card px-3 py-2 text-center shadow-sm transition-all',
          shapeClass,
          selected && 'ring-2 ring-primary ring-offset-1',
        )}
        style={style}
      >
        <EightConnectionHandles />
        {data.isLocked && (
          <Lock className="absolute right-1.5 top-1.5 h-3 w-3 text-muted-foreground" />
        )}
        <span className={cn('text-xs font-medium leading-tight break-words text-foreground', fontClass)}>
          {data.label}
        </span>
      </div>
    </NodeTooltip>
  );
});
UmlErdShapeNode.displayName = 'UmlErdShapeNode';
