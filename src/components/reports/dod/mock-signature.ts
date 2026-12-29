import type { SignatureRequestView } from '../../../../shared/types/esignature';

/**
 * Builds an in-memory mock SignatureRequestView for demo flows when provider = 'mock'.
 * Replace with the real API hook once worker HTTP routes and Drizzle migrations are wired.
 */
export function createMockSignatureRequest(
  sourceDocType: string,
  sourceDocId: string,
  signerRole = 'Preparer'
): SignatureRequestView {
  const now = new Date().toISOString();
  return {
    id: `mock-req-${sourceDocId}`,
    sourceDocType,
    sourceDocId,
    provider: 'mock',
    visualMode: 'visible',
    status: 'completed',
    currentStepIndex: 0,
    steps: [
      {
        id: `mock-step-${sourceDocId}`,
        stepIndex: 0,
        signerUserId: 'demo-user',
        signerRole,
        status: 'signed',
        providerRefId: `mock-${Date.now()}`,
        failureReason: null,
        signedAt: now,
      },
    ],
    snapshots: [],
    createdAt: now,
    updatedAt: now,
  };
}
