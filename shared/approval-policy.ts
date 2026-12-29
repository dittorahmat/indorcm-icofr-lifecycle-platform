import type {
  ApprovalPolicyConfig,
  ESignatureProviderType,
  ResolvedApprovalPolicy,
  SignatureRequestView,
} from './types/esignature';

export const DEFAULT_APPROVAL_POLICY: ApprovalPolicyConfig = {
  defaultMode: 'esignature',
  defaultProvider: 'mock',
};

/**
 * Resolves the effective approval mode and provider for a document type.
 * Org default applies unless an explicit per-document override exists.
 */
export function resolveApprovalMode(
  policy: ApprovalPolicyConfig,
  sourceDocType: string
): ResolvedApprovalPolicy {
  const override = policy.overrides?.[sourceDocType];
  if (override) {
    return {
      mode: override.mode,
      provider: override.mode === 'built_in' ? 'none' : (override.provider ?? policy.defaultProvider),
      isOverride: true,
    };
  }
  return {
    mode: policy.defaultMode,
    provider: policy.defaultMode === 'built_in' ? 'none' : policy.defaultProvider,
    isOverride: false,
  };
}

/**
 * Returns the provider to execute for a signature request.
 * Existing requests keep their locked provider snapshot even when org policy changes later.
 */
export function resolveLockedProvider(
  existingRequest: Pick<SignatureRequestView, 'provider'> | null | undefined,
  policy: ApprovalPolicyConfig,
  sourceDocType: string
): ESignatureProviderType {
  if (existingRequest) {
    return existingRequest.provider;
  }
  return resolveApprovalMode(policy, sourceDocType).provider;
}
