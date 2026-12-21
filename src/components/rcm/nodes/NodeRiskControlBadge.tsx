import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { regulatoryPairsOf, type NodeDataLike } from '@shared/control-linkage';

interface NodeRiskControlBadgeProps {
  data: NodeDataLike | undefined;
}

/** Displays compact Risk & Control count badges on BPM activity nodes (SK-5 Lampiran 3). */
export function NodeRiskControlBadge({ data }: NodeRiskControlBadgeProps) {
  const pairs = regulatoryPairsOf(data);
  if (pairs.length === 0) return null;

  const riskCount = new Set(pairs.map((p) => p.riskId).filter(Boolean)).size;
  const controlCount = new Set(pairs.map((p) => p.controlId).filter((c): c is string => typeof c === 'string' && c.length > 0 && !c.startsWith('C-TBD'))).size;

  return (
    <div className="flex items-center justify-center gap-1.5 mt-1 pt-1 border-t border-blue-200/70 text-xs font-semibold">
      {riskCount > 0 && (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200">
          <AlertTriangle className="h-2.5 w-2.5" />
          {riskCount}R
        </span>
      )}
      {controlCount > 0 && (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200">
          <ShieldCheck className="h-2.5 w-2.5" />
          {controlCount}C
        </span>
      )}
    </div>
  );
}
