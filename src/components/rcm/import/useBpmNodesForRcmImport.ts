import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { BPMNodeOption } from './rcm-import-types';

interface BpmDiagramSummary {
  id: string;
  name?: string;
  fsliName?: string;
  noGL?: string;
  nodesJson?: string;
  nodes?: Array<{ id: string; type?: string; data?: { label?: string; stepRef?: string } }>;
}

/** Fetches all BPM diagram nodes for the given working year for RCM auto-reconciliation. */
export function useBpmNodesForRcmImport(workingYear: string, enabled: boolean): BPMNodeOption[] {
  const { data } = useQuery({
    queryKey: ['bpm-diagrams-for-rcm-import', workingYear],
    queryFn: () =>
      api<{ items: BpmDiagramSummary[] }>(`/api/bpm-diagrams?year=${encodeURIComponent(workingYear)}`),
    enabled,
  });

  return useMemo<BPMNodeOption[]>(() => {
    const items = data?.items || [];
    const options: BPMNodeOption[] = [];
    for (const diag of items) {
      let rawNodes = diag.nodes;
      if (!rawNodes && diag.nodesJson) {
        try {
          rawNodes = JSON.parse(diag.nodesJson);
        } catch {
          rawNodes = [];
        }
      }
      for (const n of rawNodes || []) {
        options.push({
          id: n.id,
          label: n.data?.label || n.id,
          type: n.type || 'activity',
          stepRef: n.data?.stepRef,
          fsliName: diag.fsliName,
          noGL: diag.noGL,
          processName: diag.name,
          diagramId: diag.id,
        });
      }
    }
    return options;
  }, [data]);
}
