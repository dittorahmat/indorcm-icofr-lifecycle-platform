export type ESignatureProviderType = 'none' | 'mock' | 'bsre';

export type ApprovalMode = 'built_in' | 'esignature';

export interface ApprovalPolicyOverride {
  mode: ApprovalMode;
  provider?: Exclude<ESignatureProviderType, 'none'>;
}

export interface ApprovalPolicyConfig {
  defaultMode: ApprovalMode;
  defaultProvider: Exclude<ESignatureProviderType, 'none'>;
  overrides?: Record<string, ApprovalPolicyOverride>;
}

export interface ResolvedApprovalPolicy {
  mode: ApprovalMode;
  provider: ESignatureProviderType;
  isOverride: boolean;
}

export const DEFAULT_ESIGNATURE_PROVIDER: ESignatureProviderType = 'mock';

export type ESignatureVisualMode = 'visible' | 'invisible';

export type SignatureRequestStatus =
  | 'draft'
  | 'pending'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type SigningStepStatus = 'pending' | 'signed' | 'failed';

export interface SignatureBlockCoordinate {
  slotIndex: number;
  roleTitle: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ESignatureConfigView {
  provider: ESignatureProviderType;
  baseUrl: string | null;
  hasCredentials: boolean;
  visualMode: ESignatureVisualMode;
  updatedAt?: string;
}

export interface ESignatureConfigInput {
  provider: ESignatureProviderType;
  baseUrl?: string | null;
  credentials?: string | null;
  visualMode: ESignatureVisualMode;
}

export interface SignedDocumentSnapshotMeta {
  id: string;
  requestId: string;
  version: number;
  sha256: string;
  byteSize: number;
  mimeType: string;
  stepIndex: number | null;
  createdAt: string;
}

export interface SigningStepView {
  id: string;
  stepIndex: number;
  signerUserId: string;
  signerRole: string;
  status: SigningStepStatus;
  providerRefId: string | null;
  failureReason: string | null;
  signedAt: string | null;
}

export interface SignatureRequestView {
  id: string;
  sourceDocType: string;
  sourceDocId: string;
  provider: ESignatureProviderType;
  visualMode: ESignatureVisualMode;
  status: SignatureRequestStatus;
  currentStepIndex: number;
  steps: SigningStepView[];
  snapshots: SignedDocumentSnapshotMeta[];
  createdAt: string;
  updatedAt: string;
}
