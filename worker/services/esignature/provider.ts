import type {
  ESignatureProviderType,
  ESignatureVisualMode,
  SignatureBlockCoordinate,
} from '../../../shared/types/esignature';
import { AppError } from '../../lib/utils';

export interface ESignatureSignInput {
  pdfBytes: Uint8Array;
  nik: string;
  passphrase: string;
  visualMode: ESignatureVisualMode;
  coordinate?: SignatureBlockCoordinate;
  reason?: string;
  location?: string;
}

export interface ESignatureSignResult {
  signedPdfBytes: Uint8Array;
  providerRefId: string;
}

export interface ESignatureProviderConfig {
  provider: ESignatureProviderType;
  baseUrl?: string | null;
  credentials?: string | null;
}

export interface ESignatureProvider {
  readonly type: ESignatureProviderType;
  sign(input: ESignatureSignInput): Promise<ESignatureSignResult>;
}

/**
 * Disabled / internal-approval-only provider.
 * Returns the original bytes unchanged with an internal marker refId.
 */
export class NoneESignatureProvider implements ESignatureProvider {
  readonly type: ESignatureProviderType = 'none';

  async sign(input: ESignatureSignInput): Promise<ESignatureSignResult> {
    return {
      signedPdfBytes: input.pdfBytes,
      providerRefId: `internal-${Date.now()}`,
    };
  }
}

/**
 * Mock/demo provider simulating a real signing flow without external BSrE calls.
 * Always emits a `mock-` providerRefId so demo signatures are distinguishable in audits.
 */
export class MockESignatureProvider implements ESignatureProvider {
  readonly type: ESignatureProviderType = 'mock';

  async sign(input: ESignatureSignInput): Promise<ESignatureSignResult> {
    return {
      signedPdfBytes: input.pdfBytes,
      providerRefId: `mock-${Date.now()}`,
    };
  }
}

/**
 * BSSN BSrE / Be-Sign REST API adapter.
 * Passphrase is strictly pass-through in memory and MUST NOT be logged or persisted.
 */
export class BsreESignatureProvider implements ESignatureProvider {
  readonly type: ESignatureProviderType = 'bsre';

  constructor(
    private readonly baseUrl: string,
    private readonly credentials: string | null,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  async sign(input: ESignatureSignInput): Promise<ESignatureSignResult> {
    const endpoint = `${this.baseUrl.replace(/\/+$/, '')}/api/sign/pdf`;
    const form = new FormData();
    form.append('file', new Blob([input.pdfBytes], { type: 'application/pdf' }), 'document.pdf');
    form.append('nik', input.nik);
    form.append('passphrase', input.passphrase);
    form.append('tampilan', input.visualMode === 'visible' ? 'visible' : 'invisible');

    if (input.visualMode === 'visible' && input.coordinate) {
      form.append('page', String(input.coordinate.page));
      form.append('xAxis', String(Math.round(input.coordinate.x)));
      form.append('yAxis', String(Math.round(input.coordinate.y)));
      form.append('width', String(Math.round(input.coordinate.width)));
      form.append('height', String(Math.round(input.coordinate.height)));
    }
    if (input.reason) form.append('reason', input.reason);
    if (input.location) form.append('location', input.location);

    const headers: Record<string, string> = {};
    if (this.credentials) {
      headers['Authorization'] = this.credentials.startsWith('Basic ')
        ? this.credentials
        : `Basic ${this.credentials}`;
    }

    const res = await this.fetchImpl(endpoint, {
      method: 'POST',
      headers,
      body: form,
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => '');
      const sanitized = errorText.includes(input.passphrase) && input.passphrase
        ? '[redacted provider error]'
        : errorText.slice(0, 300);
      throw new Error(`BSrE signing failed (${res.status}): ${sanitized || 'unknown error'}`);
    }

    const buffer = await res.arrayBuffer();
    const providerRefId =
      res.headers.get('id_dokumen') ||
      res.headers.get('x-bsre-doc-id') ||
      `bsre-${Date.now()}`;

    return {
      signedPdfBytes: new Uint8Array(buffer),
      providerRefId,
    };
  }
}

export function createESignatureProvider(config: ESignatureProviderConfig): ESignatureProvider {
  if (config.provider === 'bsre') {
    if (!config.baseUrl) {
      throw new AppError('ESIGN_BASE_URL_REQUIRED', 'BSrE provider requires baseUrl configuration', 400);
    }
    return new BsreESignatureProvider(config.baseUrl, config.credentials ?? null);
  }
  if (config.provider === 'none') {
    return new NoneESignatureProvider();
  }
  return new MockESignatureProvider();
}
