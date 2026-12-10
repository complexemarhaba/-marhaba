// Resolves root-relative asset paths (e.g. "/src/assets/..." or "/assets/...")
// against the app's base URL, so images work both at the site root
// (AI Studio / Cloud Run) and under a sub-path (GitHub Pages: /-marhaba/).
export function assetUrl(path: string): string {
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return trimmed;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  return `${base}${trimmed}`;
}
