import { HOP_BY_HOP, PREFIX } from "../lib/config";

/** Extract a safe origin from a Referer header, or null if absent/invalid. */
export function safeOrigin(referer: string | null): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

/**
 * Build the header set to forward upstream: strips hop-by-hop / Cloudflare
 * internal headers and trims the proxy prefix from Referer so upstream servers
 * see the real referer.
 */
export function buildProxyHeaders(request: Request): Headers {
  const headers = new Headers(request.headers);

  for (const name of HOP_BY_HOP) {
    headers.delete(name);
  }

  const proxyBase = new URL(request.url).origin + PREFIX;
  const referer = headers.get("referer");
  if (referer && referer.startsWith(proxyBase)) {
    headers.set("referer", referer.slice(proxyBase.length));
  }

  return headers;
}
