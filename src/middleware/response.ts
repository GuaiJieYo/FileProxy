import { ALLOWED_METHODS, PREFIX, REDIRECT_STATUS } from "../lib/config";
import { safeOrigin } from "./headers";

/**
 * Stream the upstream response back with CORS headers added and any
 * 3xx Location rewritten to stay inside this proxy.
 */
export function rewriteResponse(
  request: Request,
  response: Response,
  target: URL,
): Response {
  const headers = new Headers(response.headers);
  const status = response.status;

  if (REDIRECT_STATUS.includes(status)) {
    const location = headers.get("location") || "";
    headers.set("location", rewriteLocation(location, target));
  }

  // Reflect caller origin for CORS; fall back to referer or proxy origin.
  const origin =
    request.headers.get("origin") ||
    safeOrigin(request.headers.get("referer")) ||
    new URL(request.url).origin;

  headers.set("access-control-allow-origin", origin);
  headers.set("access-control-expose-headers", "*");
  headers.set("access-control-allow-methods", ALLOWED_METHODS);
  headers.set("access-control-allow-credentials", "true");

  // Remove policies that would block embedding or leak security config.
  headers.delete("content-security-policy");
  headers.delete("content-security-policy-report-only");
  headers.delete("clear-site-data");
  headers.delete("cross-origin-resource-policy");

  return new Response(response.body, { status, headers });
}

/**
 * Rewrite a redirect Location so the next hop still routes through this proxy.
 */
export function rewriteLocation(location: string, target: URL): string {
  let next = location;

  if (!/^https?:\/\//i.test(next)) {
    if (next.startsWith("//") && !next.startsWith("///")) {
      next = PREFIX + target.protocol + next;
    } else if (target.origin.endsWith("/") || next.startsWith("/")) {
      next = PREFIX + target.origin + next;
    } else {
      next = PREFIX + target.origin + "/" + next;
    }
  } else {
    next = PREFIX + next;
  }

  return next;
}

/** CORS preflight response. */
export function preflightResponse(request: Request): Response {
  const headers = new Headers();
  const origin =
    request.headers.get("origin") ||
    safeOrigin(request.headers.get("referer")) ||
    new URL(request.url).origin;

  headers.set("access-control-allow-origin", origin);
  headers.set("access-control-allow-credentials", "true");
  headers.set("access-control-allow-methods", ALLOWED_METHODS);

  const requested = request.headers.get("access-control-request-headers");
  if (requested) {
    headers.set("access-control-allow-headers", requested);
  }

  headers.set("access-control-max-age", "1728000");

  return new Response(null, { status: 204, headers });
}
