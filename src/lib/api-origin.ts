/**
 * Server-only Express origin, validated lazily at request time so builds and
 * deployments do not require API_URL and runtime configuration changes do not
 * require a rebuild.
 */
export function getApiOrigin(): string | null {
  const raw = process.env.API_URL;
  if (!raw) return null;

  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}
