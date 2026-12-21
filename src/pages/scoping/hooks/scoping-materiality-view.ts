/**
 * @deprecated Materiality logic lives in `../materiality-session` (Materiality
 * Session module). This shim re-exports it so existing imports keep working;
 * new code must import from the session module directly.
 */
export {
  apiErrorMessage,
  appMappingsFromItems,
  deptMappingsFromAccounts,
  computeMaterialityView,
  draftFingerprint,
  originalFingerprint,
  normalizeFingerprint,
  isScopingDirty,
  isEditorLocked,
  materialitySessionState,
} from '../materiality-session';
export type {
  MaterialityViewInputs,
  DraftFingerprintInputs,
  OriginalFingerprintInputs,
  MaterialitySessionState,
} from '../materiality-session';
