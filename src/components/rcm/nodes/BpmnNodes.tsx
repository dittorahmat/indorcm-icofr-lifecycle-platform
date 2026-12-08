import type { NodeProps } from 'reactflow';
import { cn } from '@/lib/utils';
import { EightConnectionHandles, NodeTooltip } from './BaseNodeComponents';
import { getNodeStyles } from './node-style-utils';

const BpmnEventNode = ({
  data,
  selected,
  type,
  borderClass,
  doubleRing,
}: NodeProps & { borderClass: string; doubleRing?: boolean }) => {
  const { style, fontClass } = getNodeStyles(data, 48);
  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn(
          'relative group w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm transition-all',
          borderClass,
          selected && 'ring-4 ring-primary/20 border-primary shadow-lg scale-105'
        )}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        {doubleRing && (
          <div className="absolute inset-1 rounded-full border-2 border-amber-500 pointer-events-none" />
        )}
        {data.label && (
          <span
            className={cn(
              'absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-medium text-slate-700 text-xs',
              fontClass
            )}
          >
            {data.label}
          </span>
        )}
      </div>
    </NodeTooltip>
  );
};

export const BpmnStartEventNode = (props: NodeProps) => (
  <BpmnEventNode {...props} borderClass="border-2 border-emerald-600" />
);

export const BpmnIntermediateEventNode = (props: NodeProps) => (
  <BpmnEventNode {...props} borderClass="border-2 border-amber-500" doubleRing />
);

export const BpmnEndEventNode = (props: NodeProps) => (
  <BpmnEventNode {...props} borderClass="border-4 border-rose-600" />
);

export const BpmnTaskNode = ({ data, selected, type }: NodeProps) => {
  const { style, fontClass } = getNodeStyles(data, 160);
  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn(
          'relative group px-4 py-3 shadow-md rounded-xl bg-white border-2 border-slate-800 text-center transition-all flex items-center justify-center min-h-[56px]',
          selected && 'ring-4 ring-primary/20 border-primary shadow-lg scale-105'
        )}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <span className={cn('font-semibold text-slate-800 whitespace-pre-wrap break-words', fontClass)}>
          {data.label}
        </span>
      </div>
    </NodeTooltip>
  );
};

const BpmnGatewayNode = ({
  data,
  selected,
  type,
  symbol,
}: NodeProps & { symbol: 'x' | 'plus' | 'circle' }) => {
  const { style, fontClass } = getNodeStyles(data, 64);
  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn('relative group w-16 h-16 flex items-center justify-center transition-all', selected && 'scale-105')}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm">
          <polygon
            points="32,2 62,32 32,62 2,32"
            fill="white"
            stroke={selected ? '#2563eb' : '#0f172a'}
            strokeWidth="2.5"
          />
          {symbol === 'x' && (
            <>
              <line x1="23" y1="23" x2="41" y2="41" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              <line x1="41" y1="23" x2="23" y2="41" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
          {symbol === 'plus' && (
            <>
              <line x1="32" y1="20" x2="32" y2="44" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
              <line x1="20" y1="32" x2="44" y2="32" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
          {symbol === 'circle' && (
            <circle cx="32" cy="32" r="10" fill="none" stroke="#0f172a" strokeWidth="3" />
          )}
        </svg>
        {data.label && (
          <span
            className={cn(
              'absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-medium text-slate-700 text-xs',
              fontClass
            )}
          >
            {data.label}
          </span>
        )}
      </div>
    </NodeTooltip>
  );
};

export const BpmnExclusiveGatewayNode = (props: NodeProps) => (
  <BpmnGatewayNode {...props} symbol="x" />
);

export const BpmnParallelGatewayNode = (props: NodeProps) => (
  <BpmnGatewayNode {...props} symbol="plus" />
);

export const BpmnInclusiveGatewayNode = (props: NodeProps) => (
  <BpmnGatewayNode {...props} symbol="circle" />
);

export const BpmnDataObjectNode = ({ data, selected, type }: NodeProps) => {
  const { style, fontClass } = getNodeStyles(data, 72);
  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn('relative group w-[72px] h-[88px] flex items-center justify-center transition-all', selected && 'scale-105')}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <svg viewBox="0 0 72 88" className="w-full h-full drop-shadow-sm">
          <path
            d="M4 4 L50 4 L68 22 L68 84 L4 84 Z"
            fill="white"
            stroke={selected ? '#2563eb' : '#0f172a'}
            strokeWidth="2"
          />
          <path d="M50 4 L50 22 L68 22" fill="none" stroke={selected ? '#2563eb' : '#0f172a'} strokeWidth="2" />
        </svg>
        <span className={cn('absolute inset-x-2 text-center font-medium text-slate-800 whitespace-pre-wrap break-words', fontClass)}>
          {data.label}
        </span>
      </div>
    </NodeTooltip>
  );
};

export const BpmnDataStoreNode = ({ data, selected, type }: NodeProps) => {
  const { style, fontClass } = getNodeStyles(data, 80);
  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn('relative group w-20 h-[72px] flex items-center justify-center transition-all', selected && 'scale-105')}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <svg viewBox="0 0 80 72" className="w-full h-full drop-shadow-sm">
          <path
            d="M4 14 A36 10 0 0 1 76 14 L76 58 A36 10 0 0 1 4 58 Z"
            fill="white"
            stroke={selected ? '#2563eb' : '#0f172a'}
            strokeWidth="2"
          />
          <ellipse cx="40" cy="14" rx="36" ry="10" fill="white" stroke={selected ? '#2563eb' : '#0f172a'} strokeWidth="2" />
        </svg>
        <span className={cn('absolute inset-x-2 pt-3 text-center font-medium text-slate-800 whitespace-pre-wrap break-words', fontClass)}>
          {data.label}
        </span>
      </div>
    </NodeTooltip>
  );
};

export const BpmnAnnotationNode = ({ data, selected, type }: NodeProps) => {
  const { style, fontClass } = getNodeStyles(data, 160);
  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn(
          'relative group px-3 py-2 bg-white/80 border-l-4 border-t border-b border-slate-700 rounded-r-sm text-left transition-all min-h-[48px] flex items-center',
          selected && 'ring-2 ring-primary/30 border-primary shadow-md'
        )}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <span className={cn('text-slate-700 whitespace-pre-wrap break-words', fontClass)}>
          {data.label}
        </span>
      </div>
    </NodeTooltip>
  );
};
