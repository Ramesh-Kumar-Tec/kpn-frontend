/**
 * Bypass Next.js /_next/image optimizer for proxied backend /uploads/ paths
 * (which are handled via Next.js rewrites and don't exist in public/),
 * remote URLs, and inline data/blob URLs, while keeping full Next.js Image
 * optimization for local /images/ and /banner_images/ assets.
 */
export function isUnoptimizedSrc(src?: string | null): boolean {
  if (!src) return false;
  return (
    src.startsWith('/uploads/') ||
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('blob:')
  );
}
