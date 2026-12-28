export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Mask a 16-digit Indonesian NIK so only the first 4 and last 4 digits are visible.
 */
export function maskNik(nik: string): string {
  const trimmed = nik.trim();
  if (trimmed.length <= 8) return '****';
  return `${trimmed.slice(0, 4)}${'*'.repeat(trimmed.length - 8)}${trimmed.slice(-4)}`;
}
