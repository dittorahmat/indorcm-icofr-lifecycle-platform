import React from 'react';
import type { NodeProps } from 'reactflow';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EightConnectionHandles, NodeTooltip } from './BaseNodeComponents';
import { getNodeStyles } from './node-style-utils';

interface ShapeSpec {
  defaultWidth: number;
  heightClass: string;
  viewBox: string;
  renderSvg: () => React.ReactNode;
  containerClass?: string;
}

const SHAPE_SPECS: Record<string, ShapeSpec> = {
  rectangle: {
    defaultWidth: 160,
    heightClass: 'h-14',
    viewBox: '0 0 160 56',
    renderSvg: () => <rect x="2" y="2" width="156" height="52" fill="white" stroke="#0f172a" strokeWidth="2" />,
  },
  'rounded-rect': {
    defaultWidth: 160,
    heightClass: 'h-14',
    viewBox: '0 0 160 56',
    renderSvg: () => <rect x="2" y="2" width="156" height="52" rx="12" ry="12" fill="white" stroke="#0f172a" strokeWidth="2" />,
  },
  ellipse: {
    defaultWidth: 120,
    heightClass: 'h-[70px]',
    viewBox: '0 0 120 70',
    renderSvg: () => <ellipse cx="60" cy="35" rx="58" ry="33" fill="white" stroke="#0f172a" strokeWidth="2" />,
  },
  text: {
    defaultWidth: 120,
    heightClass: 'h-10',
    viewBox: '0 0 120 40',
    renderSvg: () => <rect x="1" y="1" width="118" height="38" fill="transparent" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 3" />,
  },
  container: {
    defaultWidth: 220,
    heightClass: 'h-[140px]',
    viewBox: '0 0 220 140',
    renderSvg: () => (
      <>
        <rect x="2" y="2" width="216" height="136" rx="6" ry="6" fill="#f8fafc" fillOpacity="0.6" stroke="#475569" strokeWidth="2" />
        <line x1="2" y1="28" x2="218" y2="28" stroke="#475569" strokeWidth="1.5" />
      </>
    ),
    containerClass: 'items-start pt-1.5',
  },
  'line-arrow': {
    defaultWidth: 140,
    heightClass: 'h-10',
    viewBox: '0 0 140 40',
    renderSvg: () => (
      <>
        <line x1="6" y1="20" x2="124" y2="20" stroke="#0f172a" strokeWidth="2.5" />
        <polygon points="122,13 136,20 122,27" fill="#0f172a" />
      </>
    ),
    containerClass: 'items-start pt-0.5',
  },
  callout: {
    defaultWidth: 150,
    heightClass: 'h-[70px]',
    viewBox: '0 0 150 70',
    renderSvg: () => (
      <path d="M4 4 H146 V50 H52 L32 66 L36 50 H4 Z" fill="white" stroke="#0f172a" strokeWidth="2" />
    ),
    containerClass: 'pb-3',
  },
  cylinder: {
    defaultWidth: 100,
    heightClass: 'h-20',
    viewBox: '0 0 100 80',
    renderSvg: () => (
      <>
        <path d="M4 14 V66 A46 10 0 0 0 96 66 V14 Z" fill="white" stroke="#0f172a" strokeWidth="2" />
        <ellipse cx="50" cy="14" rx="46" ry="10" fill="white" stroke="#0f172a" strokeWidth="2" />
      </>
    ),
    containerClass: 'pt-3',
  },
  cloud: {
    defaultWidth: 150,
    heightClass: 'h-20',
    viewBox: '0 0 150 80',
    renderSvg: () => (
      <path
        d="M36 64 H116 A20 20 0 0 0 120 26 A26 26 0 0 0 70 16 A24 24 0 0 0 30 30 A18 18 0 0 0 36 64 Z"
        fill="white"
        stroke="#0f172a"
        strokeWidth="2"
      />
    ),
  },
  star: {
    defaultWidth: 80,
    heightClass: 'h-20',
    viewBox: '0 0 80 80',
    renderSvg: () => (
      <polygon
        points="40,4 49,28 75,28 54,44 62,70 40,54 18,70 26,44 5,28 31,28"
        fill="white"
        stroke="#0f172a"
        strokeWidth="2"
      />
    ),
  },
  banner: {
    defaultWidth: 160,
    heightClass: 'h-[60px]',
    viewBox: '0 0 160 60',
    renderSvg: () => (
      <path d="M4 8 H156 L142 30 L156 52 H4 L18 30 Z" fill="white" stroke="#0f172a" strokeWidth="2" />
    ),
  },
  'block-arrow': {
    defaultWidth: 150,
    heightClass: 'h-[60px]',
    viewBox: '0 0 150 60',
    renderSvg: () => (
      <polygon points="4,18 106,18 106,6 146,30 106,54 106,42 4,42" fill="white" stroke="#0f172a" strokeWidth="2" />
    ),
  },
  'table-item': {
    defaultWidth: 180,
    heightClass: 'h-[90px]',
    viewBox: '0 0 180 90',
    renderSvg: () => (
      <>
        <rect x="2" y="2" width="176" height="86" fill="white" stroke="#0f172a" strokeWidth="2" />
        <line x1="2" y1="28" x2="178" y2="28" stroke="#0f172a" strokeWidth="1.5" />
        <line x1="2" y1="58" x2="178" y2="58" stroke="#cbd5e1" strokeWidth="1" />
      </>
    ),
    containerClass: 'items-start pt-1.5',
  },
  'subprocess-container': {
    defaultWidth: 220,
    heightClass: 'h-[140px]',
    viewBox: '0 0 220 140',
    renderSvg: () => (
      <>
        <rect x="2" y="2" width="216" height="136" rx="8" ry="8" fill="#f8fafc" fillOpacity="0.6" stroke="#334155" strokeWidth="2" strokeDasharray="6 3" />
        <rect x="96" y="114" width="28" height="18" rx="2" fill="white" stroke="#334155" strokeWidth="1.5" />
        <line x1="110" y1="118" x2="110" y2="128" stroke="#334155" strokeWidth="1.5" />
        <line x1="105" y1="123" x2="115" y2="123" stroke="#334155" strokeWidth="1.5" />
      </>
    ),
    containerClass: 'items-start pt-2',
  },
};

export const GenericShapeNode: React.FC<NodeProps> = ({ data, selected, type }) => {
  const spec = SHAPE_SPECS[type ?? 'rectangle'] ?? SHAPE_SPECS.rectangle;
  const { style, fontClass } = getNodeStyles(data, spec.defaultWidth);

  return (
    <NodeTooltip data={data} type={type} selected={selected}>
      <div
        style={style}
        className={cn(
          'relative group transition-all',
          spec.heightClass,
          selected && 'scale-105'
        )}
      >
        <EightConnectionHandles isLocked={data.isLocked} selected={selected} />
        <svg width="100%" height="100%" viewBox={spec.viewBox} preserveAspectRatio="none" className="absolute inset-0">
          {spec.renderSvg()}
        </svg>
        <div className={cn('absolute inset-0 flex items-center justify-center px-3 z-10', spec.containerClass)}>
          <span className={cn('font-semibold text-slate-700 text-center whitespace-pre-wrap break-words max-h-full overflow-y-auto scrollbar-none', fontClass)}>
            {data.label}
          </span>
        </div>
        {data.isLocked && (
          <div className="absolute -top-2 -right-2 bg-amber-50 border border-amber-200 text-amber-600 rounded-full p-0.5 shadow-sm z-20">
            <Lock className="h-3 w-3" />
          </div>
        )}
      </div>
    </NodeTooltip>
  );
};
