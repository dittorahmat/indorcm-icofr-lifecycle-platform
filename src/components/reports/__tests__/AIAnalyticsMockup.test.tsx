import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AIAnalyticsMockup } from '@/components/reports/AIAnalyticsMockup';
import { AI_AVIATION_DRILLDOWN_DATA } from '@shared/ai-aviation-data';
import {
  AI_ASDP_DRILLDOWN_DATA,
  ASDP_OPERATIONAL_TRENDS,
  ASDP_QUALITY_BENCHMARKS,
  ASDP_CCM_ALERTS,
} from '@shared/ai-asdp-data';
import reportsEn from '@/i18n/locales/en/reports.json';
import reportsId from '@/i18n/locales/id/reports.json';
import { AIDrilldownView } from '@/components/reports/ai-hub/AIDrilldownView';
import { validateI18nKey } from '@/test/mock-i18n';

vi.mock('@/hooks/use-organization-branding', () => ({
  useOrganizationBranding: () => ({ companyName: 'PT ASDP Indonesia Ferry' }),
}));

// Recharts ResponsiveContainer measures layout via ResizeObserver (absent in jsdom)
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      validateI18nKey(key);
      const subKey = key.replace(/^aiHub\./, '');
      const parts = subKey.split('.');
      let current: unknown = reportsEn.aiHub;
      for (const p of parts) {
        if (current && typeof current === 'object' && p in current) {
          current = (current as Record<string, unknown>)[p];
        } else {
          current = undefined;
          break;
        }
      }
      const raw = typeof current === 'string' ? current : (options?.defaultValue as string | undefined);
      if (raw && typeof raw === 'string') {
        let interpolated = raw;
        if (options) {
          for (const [k, v] of Object.entries(options)) {
            interpolated = interpolated.replace(new RegExp(`{{${k}}}`, 'g'), String(v));
          }
        }
        return interpolated;
      }
      return (options?.defaultValue as string | undefined) ?? key;
    },
  }),
}));

describe('AIAnalyticsMockup (PT ASDP Indonesia Ferry Operations)', () => {
  it('preserves legacy AirNav aviation drilldown data for backward compatibility and archival reference', () => {
    const ids = Object.keys(AI_AVIATION_DRILLDOWN_DATA).sort();
    expect(ids).toEqual(
      ['atc-roster', 'cns-maintenance', 'movement-leakage', 'route-charges-recon', 'track-anomaly', 'vendor-invoice-nlp'].sort()
    );
    for (const engine of Object.values(AI_AVIATION_DRILLDOWN_DATA)) {
      expect(engine.metrics.length).toBeGreaterThan(0);
      expect(engine.chart.title.length).toBeGreaterThan(0);
      expect(engine.chart.data.length).toBeGreaterThan(0);
      expect(engine.findings.length).toBeGreaterThan(0);
    }
  });

  it('exposes 4 ASDP Indonesia Ferry drilldown engines with complete metrics, charts, and inspection findings', () => {
    const ids = Object.keys(AI_ASDP_DRILLDOWN_DATA).sort();
    expect(ids).toEqual(
      [
        'ferizy-manifest-recon',
        'pso-subsidy-audit',
        'sparepart-port-procurement',
        'vessel-bunker-maintenance',
      ].sort()
    );

    const chartTypes = new Set(Object.values(AI_ASDP_DRILLDOWN_DATA).map((d) => d.chart.type));
    expect(chartTypes.has('scatter')).toBe(true);
    expect(chartTypes.has('radar')).toBe(true);
    expect(chartTypes.has('bar')).toBe(true);
    expect(ASDP_OPERATIONAL_TRENDS.length).toBeGreaterThan(0);
    expect(ASDP_QUALITY_BENCHMARKS.length).toBeGreaterThan(0);
    expect(ASDP_CCM_ALERTS.length).toBeGreaterThan(0);

    for (const engine of Object.values(AI_ASDP_DRILLDOWN_DATA)) {
      expect(engine.metrics.length).toBeGreaterThan(0);
      expect(engine.chart.title.length).toBeGreaterThan(0);
      expect(engine.chart.data.length).toBeGreaterThan(0);
      expect(engine.findings.length).toBeGreaterThan(0);
    }

    expect(ASDP_OPERATIONAL_TRENDS.length).toBeGreaterThanOrEqual(6);
    expect(ASDP_QUALITY_BENCHMARKS.length).toBe(4);
    expect(ASDP_CCM_ALERTS.length).toBeGreaterThanOrEqual(5);

    // Lock dynamic aiHub.headers.<key> against en & id locale bundles
    const enHeaders = reportsEn.aiHub.headers as Record<string, string>;
    const idHeaders = reportsId.aiHub.headers as Record<string, string>;
    for (const engine of Object.values(AI_ASDP_DRILLDOWN_DATA)) {
      const sampleFinding = engine.findings[0];
      if (!sampleFinding) continue;
      for (const key of Object.keys(sampleFinding)) {
        expect(enHeaders[key], `Missing en aiHub.headers.${key}`).toBeTruthy();
        expect(idHeaders[key], `Missing id aiHub.headers.${key}`).toBeTruthy();
      }
    }

    // Ensure no leftover archived Peruri domain terms remain in aiHub locale bundles
    const serializedEn = JSON.stringify(reportsEn.aiHub);
    const serializedId = JSON.stringify(reportsId.aiHub);
    expect(serializedEn).not.toMatch(/Peruri|Excise|Intaglio|Banknote/i);
    expect(serializedId).not.toMatch(/Peruri|Khazanah|Uang Kertas|Pita Cukai/i);
  });

  it('renders ASDP analytics tab with Ferizy, vessel, and PSO metrics without legacy aviation labels', () => {
    render(<AIAnalyticsMockup />);
    expect(screen.getByText('Digital Control Analytics Hub')).toBeTruthy();
    expect(screen.getByText('Ferizy Vehicle Volume vs Crossing Revenue Billings')).toBeTruthy();
    expect(screen.getByText('Print Yield & Delivery Reconciliation')).toBeTruthy();
    expect(screen.getByText('0.24% Variance')).toBeTruthy();
    expect(screen.getByText('14 Batches')).toBeTruthy();
    expect(screen.getByText('Production Quality & Defect Tolerance')).toBeTruthy();
    expect(screen.getByText('Security Substrate & Ink Discrepancy')).toBeTruthy();
    expect(screen.getByText('Quality Inspection Rejection Spike')).toBeTruthy();
    expect(screen.getByText('PSO Subsidy & PO Duplication')).toBeTruthy();

    // Verify absence of AirNav / maritime legacy labels
    expect(screen.queryByText(/AirNav/i)).toBeNull();
    expect(screen.queryByText(/Traffic Movements vs Route Charges/i)).toBeNull();
    expect(screen.queryByText(/FIR Handover/i)).toBeNull();
    expect(screen.queryByText(/CNS Maintenance/i)).toBeNull();
    expect(screen.queryByText(/GNSS Interference/i)).toBeNull();
    expect(screen.queryByText(/Bunker/i)).toBeNull();
    expect(screen.queryByText(/PELNI/i)).toBeNull();
  });

  it('lists all 4 ASDP AI use cases and allows interactive drilldown to workbench and discovery log for all cases', async () => {
    const user = userEvent.setup();
    render(<AIAnalyticsMockup />);

    await user.click(screen.getByRole('tab', { name: /AI Use Cases/ }));

    const expectedCases = [
      {
        title: 'Ferizy E-Ticketing & Port Manifest Reconciliation',
        findingSample: 'FRZ-MRK-2026-081',
      },
      {
        title: 'Vessel Bunker Fuel & Docking Cost Anomaly',
        findingSample: 'KMP Portlink III',
      },
      {
        title: 'Pioneer Route Subsidy (PSO) Audit',
        findingSample: 'PSO-KPG-2026-019',
      },
      {
        title: 'Vessel Sparepart & Port Asset Procurement Control',
        findingSample: 'PO-ASDP-2026-884',
      },
    ];

    for (const testCase of expectedCases) {
      const cardTitle = await screen.findByText(testCase.title);
      expect(cardTitle).toBeTruthy();

      await user.click(cardTitle);
      expect(await screen.findByText((_, el) => el?.textContent?.trim() === 'ASDP Analytical Workbench')).toBeTruthy();
      expect(await screen.findByText((_, el) => el?.textContent?.trim() === 'Operational & Control Discovery Log')).toBeTruthy();
      expect(await screen.findByText(testCase.findingSample)).toBeTruthy();

      // Return back to cases grid
      const backBtn = screen.getByRole('button', { name: /Back to Cases/i });
      await user.click(backBtn);
      expect(await screen.findByText(testCase.title)).toBeTruthy();
    }
  });

  it('renders ASDP CCM continuous monitoring with operational alerts and automated control coverage', async () => {
    const user = userEvent.setup();
    render(<AIAnalyticsMockup />);
    const byFullText = (text: string) => screen.getByText((_, el) => el?.textContent?.trim() === text);

    await user.click(screen.getByRole('tab', { name: /CCM Monitoring/ }));
    expect(byFullText('Continuous Control Monitoring (CCM)')).toBeTruthy();
    expect(screen.getByText(/Ferizy Gate #04 Pelabuhan Merak/)).toBeTruthy();
    expect(screen.getByText(/Bunker BBM KMP Portlink III/)).toBeTruthy();
    expect(screen.getByText(/Rekonsiliasi Settlement Ferizy/)).toBeTruthy();
    expect(screen.getByText(/Klaim Subsidi PSO Cabang Kupang/)).toBeTruthy();
    expect(screen.getByText('ASDP Operational Control Effectiveness')).toBeTruthy();
    expect(screen.getByText('+1.2% from prior cycle')).toBeTruthy();
    expect(screen.getByText('Automated Security & Digital Controls')).toBeTruthy();
    expect(screen.getByText('Manual Quality & Vault Protocols')).toBeTruthy();

    // Verify absence of aviation alerts
    expect(screen.queryByText(/GNSS Interference/i)).toBeNull();
    expect(screen.queryByText(/ILS Calibration/i)).toBeNull();
    expect(screen.queryByText(/Makassar FIR/i)).toBeNull();
  });

  it('renders graceful fallback when useCase is undefined or data is missing', () => {
    const onBack = vi.fn();
    const { rerender } = render(<AIDrilldownView useCase={undefined} onBack={onBack} />);
    expect(screen.getByRole('button', { name: /Back to Cases/i })).toBeTruthy();

    const dummyUseCase = {
      id: 'non-existent-case',
      title: 'Unknown Scenario',
      icon: <span />,
      desc: 'Description',
      status: 'LIVE' as const,
      color: 'text-sky-700 bg-sky-50 border-sky-200',
      precision: '99%',
    };
    rerender(<AIDrilldownView useCase={dummyUseCase} onBack={onBack} />);
    expect(screen.getByText(/Data for Unknown Scenario not available in ASDP Mockup/i)).toBeTruthy();
  });

  it('verifies 100% key parity between en and id reports locale bundles for aiHub', () => {
    function getLeafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
      let keys: string[] = [];
      for (const [k, v] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          keys = keys.concat(getLeafKeys(v as Record<string, unknown>, fullKey));
        } else {
          keys.push(fullKey);
        }
      }
      return keys.sort();
    }

    const enKeys = getLeafKeys(reportsEn.aiHub as Record<string, unknown>);
    const idKeys = getLeafKeys(reportsId.aiHub as Record<string, unknown>);

    expect(idKeys).toEqual(enKeys);
  });
});
