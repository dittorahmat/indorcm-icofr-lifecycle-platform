import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Organization } from '@shared/types';
import { RcmMatrixPage } from './RcmMatrixPage';
import { elcMatrixDescriptor, ELCItem } from './elc-matrix-descriptor';

interface RCMELCPageProps {
  embedded?: boolean;
  workingYearOverride?: string;
  relevantFsli?: string;
}

export function RCMELCPage({ embedded, workingYearOverride }: RCMELCPageProps) {
  const [selectedOrgId] = React.useState<string>('all');
  const { data: orgsData } = useQuery({
    queryKey: ['organizations-list'],
    queryFn: () => api<{ organizations: Organization[] }>('/api/auth/organization/list'),
    staleTime: 300000,
  });

  const transformItems = React.useCallback((items: ELCItem[]) => {
    const orgs = orgsData?.organizations || [];
    const mapped = items.map((item, idx) => ({
      ...item,
      no: idx + 1,
      mappingId: item.id,
      companyName: orgs.find(o => o.id === item.organizationId)?.name || 'N/A',
      mappedControlName: item.name,
      mappedControlDescription: item.description,
    }));
    return selectedOrgId === 'all' ? mapped : mapped.filter(item => item.organizationId === selectedOrgId);
  }, [orgsData?.organizations, selectedOrgId]);

  return (
    <RcmMatrixPage
      descriptor={elcMatrixDescriptor}
      embedded={embedded}
      workingYearOverride={workingYearOverride}
      transformItems={transformItems}
    />
  );
}
