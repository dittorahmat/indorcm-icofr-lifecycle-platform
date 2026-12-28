import type {
  ESignatureConfigInput,
  ESignatureConfigView,
  SignatureBlockCoordinate,
  SignatureRequestView,
  SignedDocumentSnapshotMeta,
  SigningStepView,
} from '../../../shared/types/esignature';
import { AppError } from '../../lib/utils';
import { sha256Hex } from './crypto';
import { createESignatureProvider, type ESignatureProvider } from './provider';

export interface ESignatureAuditEvent {
  organizationId: string;
  actorUserId: string;
  action: string;
  requestId?: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface StoredSnapshotRecord {
  meta: SignedDocumentSnapshotMeta;
  bytes: Uint8Array;
}

export interface ESignatureRepository {
  getConfig(organizationId: string): Promise<ESignatureConfigView>;
  getRawCredentials(organizationId: string): Promise<string | null>;
  saveConfig(organizationId: string, input: ESignatureConfigInput): Promise<ESignatureConfigView>;
  createRequest(input: {
    organizationId: string;
    sourceDocType: string;
    sourceDocId: string;
    provider: ESignatureConfigView['provider'];
    visualMode: ESignatureConfigView['visualMode'];
    signers: Array<{ userId: string; role: string }>;
  }): Promise<SignatureRequestView>;
  getRequest(organizationId: string, requestId: string): Promise<SignatureRequestView | null>;
  saveSnapshot(
    organizationId: string,
    requestId: string,
    bytes: Uint8Array,
    sha256: string,
    stepIndex: number | null
  ): Promise<SignedDocumentSnapshotMeta>;
  getSnapshot(organizationId: string, requestId: string, version: number): Promise<StoredSnapshotRecord | null>;
  getLatestSnapshot(organizationId: string, requestId: string): Promise<StoredSnapshotRecord | null>;
  markStepSigned(
    organizationId: string,
    requestId: string,
    stepIndex: number,
    providerRefId: string
  ): Promise<SignatureRequestView>;
  markStepFailed(
    organizationId: string,
    requestId: string,
    stepIndex: number,
    reason: string
  ): Promise<SignatureRequestView>;
  recordAudit(event: ESignatureAuditEvent): Promise<void>;
}

export class ESignatureService {
  constructor(
    private readonly repo: ESignatureRepository,
    private readonly providerFactory: (
      config: ESignatureConfigView,
      credentials: string | null
    ) => ESignatureProvider = (config, credentials) =>
      createESignatureProvider({
        provider: config.provider,
        baseUrl: config.baseUrl,
        credentials,
      })
  ) {}

  async getConfig(organizationId: string): Promise<ESignatureConfigView> {
    return this.repo.getConfig(organizationId);
  }

  async updateConfig(
    organizationId: string,
    actorUserId: string,
    input: ESignatureConfigInput
  ): Promise<ESignatureConfigView> {
    if (input.provider === 'bsre' && !input.baseUrl) {
      throw new AppError('ESIGN_BASE_URL_REQUIRED', 'baseUrl is required when provider is bsre', 400);
    }
    const updated = await this.repo.saveConfig(organizationId, input);
    await this.repo.recordAudit({
      organizationId,
      actorUserId,
      action: 'esignature.config.updated',
      metadata: {
        provider: updated.provider,
        visualMode: updated.visualMode,
        hasCredentials: updated.hasCredentials,
      },
    });
    return updated;
  }

  async createRequestWithInitialSnapshot(params: {
    organizationId: string;
    actorUserId: string;
    sourceDocType: string;
    sourceDocId: string;
    signers: Array<{ userId: string; role: string }>;
    pdfBytes: Uint8Array;
  }): Promise<SignatureRequestView> {
    if (params.signers.length === 0) {
      throw new AppError('ESIGN_SIGNER_REQUIRED', 'At least one signer is required in the Signing Chain', 400);
    }
    const config = await this.repo.getConfig(params.organizationId);
    const request = await this.repo.createRequest({
      organizationId: params.organizationId,
      sourceDocType: params.sourceDocType,
      sourceDocId: params.sourceDocId,
      provider: config.provider,
      visualMode: config.visualMode,
      signers: params.signers,
    });

    const sha256 = await sha256Hex(params.pdfBytes);
    await this.repo.saveSnapshot(params.organizationId, request.id, params.pdfBytes, sha256, null);
    await this.repo.recordAudit({
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: 'esignature.request.created',
      requestId: request.id,
      metadata: {
        sourceDocType: params.sourceDocType,
        sourceDocId: params.sourceDocId,
        provider: config.provider,
        initialSha256: sha256,
      },
    });

    const hydrated = await this.repo.getRequest(params.organizationId, request.id);
    if (!hydrated) {
      throw new AppError('ESIGN_REQUEST_RELOAD_FAILED', 'Failed to reload created signature request', 500);
    }
    return hydrated;
  }

  /**
   * Signs the current active step in the serial Signing Chain.
   * Passphrase is strictly ephemeral and never persisted or logged.
   * Failure is atomic: the prior snapshot is never overwritten.
   */
  async signActiveStep(params: {
    organizationId: string;
    requestId: string;
    actorUserId: string;
    nik: string;
    passphrase: string;
    coordinate?: SignatureBlockCoordinate;
    reason?: string;
    location?: string;
  }): Promise<SignatureRequestView> {
    const request = await this.repo.getRequest(params.organizationId, params.requestId);
    if (!request) {
      throw new AppError('ESIGN_REQUEST_NOT_FOUND', 'Signature request not found', 404);
    }
    if (request.status === 'completed' || request.status === 'cancelled') {
      throw new Error(`Signature request is already ${request.status}`);
    }

    const activeStep: SigningStepView | undefined = request.steps[request.currentStepIndex];
    if (!activeStep) {
      throw new AppError('ESIGN_NO_ACTIVE_STEP', 'No active signing step available', 409);
    }
    if (activeStep.signerUserId !== params.actorUserId) {
      throw new AppError('ESIGN_WRONG_SIGNER', 'Only the active signer in the Signing Chain may sign this step', 403);
    }

    const latestSnapshot = await this.repo.getLatestSnapshot(params.organizationId, params.requestId);
    if (!latestSnapshot) {
      throw new AppError('ESIGN_SNAPSHOT_NOT_FOUND', 'No PDF snapshot found for this signature request', 404);
    }

    const config = await this.repo.getConfig(params.organizationId);
    const credentials = await this.repo.getRawCredentials(params.organizationId);
    const provider = this.providerFactory(config, credentials);

    try {
      const result = await provider.sign({
        pdfBytes: latestSnapshot.bytes,
        nik: params.nik,
        passphrase: params.passphrase,
        visualMode: request.visualMode,
        coordinate: params.coordinate,
        reason: params.reason,
        location: params.location,
      });

      const nextSha256 = await sha256Hex(result.signedPdfBytes);
      await this.repo.saveSnapshot(
        params.organizationId,
        params.requestId,
        result.signedPdfBytes,
        nextSha256,
        activeStep.stepIndex
      );
      const updated = await this.repo.markStepSigned(
        params.organizationId,
        params.requestId,
        activeStep.stepIndex,
        result.providerRefId
      );
      await this.repo.recordAudit({
        organizationId: params.organizationId,
        actorUserId: params.actorUserId,
        action: 'esignature.step.signed',
        requestId: params.requestId,
        metadata: {
          stepIndex: activeStep.stepIndex,
          provider: provider.type,
          providerRefId: result.providerRefId,
          sha256: nextSha256,
        },
      });
      return updated;
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Signing failed';
      const safeMessage =
        params.passphrase && rawMessage.includes(params.passphrase)
          ? rawMessage.replaceAll(params.passphrase, '[REDACTED]')
          : rawMessage;

      await this.repo.markStepFailed(
        params.organizationId,
        params.requestId,
        activeStep.stepIndex,
        safeMessage
      );
      await this.repo.recordAudit({
        organizationId: params.organizationId,
        actorUserId: params.actorUserId,
        action: 'esignature.step.failed',
        requestId: params.requestId,
        metadata: {
          stepIndex: activeStep.stepIndex,
          provider: provider.type,
          reason: safeMessage,
        },
      });
      throw new Error(safeMessage);
    }
  }
}
