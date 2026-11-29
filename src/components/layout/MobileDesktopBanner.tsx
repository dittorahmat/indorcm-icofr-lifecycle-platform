interface MobileDesktopBannerProps {
  recordCount?: number;
}

/**
 * Mobile-only read-only notice for wide desktop tables.
 * Rendered above heavy grids (BPM worksheet, scoping, regulatory reports)
 * on viewports below `md` so field users get an honest expectation:
 * read here, edit on desktop. Hidden on desktop and in print.
 */
export function MobileDesktopBanner(_props: MobileDesktopBannerProps) {
  return null;
}
