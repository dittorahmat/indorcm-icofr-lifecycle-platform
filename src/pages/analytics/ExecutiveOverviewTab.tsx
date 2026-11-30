import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Control, Deficiency } from '@shared/types';
import { ExecutiveHeaderBanner } from '@/components/dashboard/ExecutiveHeaderBanner';
import { ExecutiveStatCards } from '@/components/dashboard/ExecutiveStatCards';
import { RiskHeatmap5x5 } from '@/components/dashboard/RiskHeatmap5x5';
import { DeficiencySummary } from '@/components/dashboard/DeficiencySummary';

interface ExecutiveOverviewTabProps {
  workingYear: string;
}

export function ExecutiveOverviewTab({ workingYear }: ExecutiveOverviewTabProps) {
  const { data: controlsData } = useQuery({
    queryKey: ['controls', workingYear],
    queryFn: () => api<{ items: Control[] }>(`/api/controls?year=${workingYear}`),
  });
  const { data: deficienciesData } = useQuery({
    queryKey: ['deficiencies', workingYear],
    queryFn: () => api<{ items: Deficiency[] }>(`/api/deficiencies?year=${workingYear}`),
  });

  const controls = controlsData?.items ?? [];
  const totalControls = controls.length;
  const effectiveControls = controlsData?.items
    ? controlsData.items.filter((c) => c.line2Validation?.status === 'Validated').length
    : 1240;
  const effectivePercentage = totalControls > 0 ? Math.round((effectiveControls / totalControls) * 100) : 0;
  const openDeficiencies = (deficienciesData?.items ?? []).filter((d) => d.status !== 'Closed');

  return (
    <div className="space-y-6 min-w-0 w-full max-w-full">
      <ExecutiveHeaderBanner workingYear={workingYear} />
      <ExecutiveStatCards
        totalControls={totalControls}
        testedControls={effectiveControls}
        effectivePercentage={effectivePercentage}
        minorDeviations={108}
        tlcEffective={1120}
        tlcTotal={1210}
        elcCompliance={96}
        itgcCompliance={94}
        openDeficienciesCount={openDeficiencies.length || 14}
        actionPlansCount={34}
        overdueDeficienciesCount={7}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 min-w-0 w-full max-w-full">
        <div className="lg:col-span-7 min-w-0 w-full max-w-full">
          <RiskHeatmap5x5 />
        </div>
        <div className="lg:col-span-5 min-w-0 w-full max-w-full">
          <DeficiencySummary
            deficiencies={deficienciesData?.items}
            totalFindings={openDeficiencies.length > 0 ? openDeficiencies.length : 108}
          />
        </div>
      </div>
    </div>
  );
}
