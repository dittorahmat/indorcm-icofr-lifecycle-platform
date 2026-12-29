export type BpmCanvasMode = 'diagram' | 'overlay';

export interface BpmOverlayImageMeta {
  /** Storage key inside R2 / local filesystem backend */
  key: string;
  /** Authenticated API URL to fetch the image bytes */
  url: string;
  /** Intrinsic image width in pixels */
  width: number;
  /** Intrinsic image height in pixels */
  height: number;
  /** MIME type (image/png | image/jpeg | image/webp) */
  contentType: string;
}

export interface BpmDiagramOverlayMetadata {
  /** Currently active editor/viewer mode */
  canvasMode?: BpmCanvasMode;
  /** Reference image metadata for As-Is Overlay Canvas */
  overlayImage?: BpmOverlayImageMeta | null;
}

export const ALLOWED_OVERLAY_IMAGE_TYPES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
} as const;

export type AllowedOverlayMime = keyof typeof ALLOWED_OVERLAY_IMAGE_TYPES;

export const MAX_OVERLAY_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function resolveOverlayImageExtension(mimeType: string | undefined | null, filename?: string): string | null {
  const normalized = (mimeType || '').toLowerCase().trim();
  if (normalized in ALLOWED_OVERLAY_IMAGE_TYPES) {
    return ALLOWED_OVERLAY_IMAGE_TYPES[normalized as AllowedOverlayMime];
  }
  if (filename) {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'png') return 'png';
    if (ext === 'jpg' || ext === 'jpeg') return 'jpg';
    if (ext === 'webp') return 'webp';
  }
  return null;
}

export function isOverlayNode(node: { type?: string } | null | undefined): boolean {
  return node?.type === 'controlPin';
}
