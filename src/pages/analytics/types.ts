export interface AnalyticsSummary {
  totalRisks: number;
  totalControls: number;
  toePassRate: number;
  csaHealthScore: number;
  openDeficiencies: number;
  materialWeaknesses: number;
  complianceRate: number;
  mitigationProgress: number;
  controlsByEffectiveness: Array<{
    name: string;
    value: number;
  }>;
}

export type ResidualRiskStatus = 'Low' | 'Moderate' | 'High';

export interface ControlDetail {
  id: string;
  code: string;
  cycle: string;
  impact: string;
  impactDesc: string;
  csa: string;
  csaDesc: string;
  residualStatus: ResidualRiskStatus;
}

export interface HeatmapResponse {
  matrix: Record<string, Array<{ id: string; code: string; title: string }>>;
  controls: Record<string, ControlDetail>;
}

export interface RiskBubbleItem {
  id: string;
  process: string;
  name: string;
  rating: string;
  x: number;
  y: number;
  z: number;
}

export interface TestingEvaluationResponse {
  radarScores: Array<{
    pillar: string;
    score: number;
    fullMark: number;
  }>;
  statusBreakdown: Array<{
    name: string;
    value: number;
  }>;
}

export interface RemediationDODResponse {
  remediationStatus: Array<{
    name: string;
    value: number;
  }>;
  severityBreakdown: Array<{
    name: string;
    value: number;
  }>;
  slaComplianceRate: number;
}

export type AnalyticsTab =
  | 'executive-overview'
  | 'analytics-overview'
  | 'csa-heatmap'
  | 'bubble-analytics'
  | 'tod-toe-charts'
  | 'remediation-dod-charts';
