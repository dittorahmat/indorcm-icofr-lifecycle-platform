/**
 * Standardized column widths for RCM (Risk and Control Matrix) tables.
 * Ensures consistent narrative density across TLC, ITGC, ELC, and Verification tables.
 */
export const RCM_NARRATIVE_WIDTHS = {
  processInfo: '220px',
  subProcess: '200px',
  riskDesc: '420px',
  controlName: '300px',
  controlDesc: '460px',
  supportingDocs: '200px',
  elcName: '290px',
  elcDescription: '450px',
  elcSupportingDocs: '180px',
  verificationControlName: '360px',
  verificationControlDesc: '560px',
} as const;
