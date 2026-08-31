import { buildProxyHeaders } from "../middleware/headers";
import { rewriteResponse } from "../middleware/response";

/** Parse a target string into a URL, defaulting the scheme and validating it. */
export function toUrl(targetStr: string): URL | null {
  let s = targetStr;
  if (s.startsWith("github")) {
    s = "https://" + s;
  }
  try {
    const url = new URL(s);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

/**
 * Forward the request to the target and stream the (CORS-rewritten) response.
 */
export async function proxy(request: Request, targetStr: string): Promise<Response> {
  const target = toUrl(targetStr);
  if (!target) {
    return new Response("invalid target url", { status: 400 });
  }

  const response = await fetch(target, {
    method: request.method,
    headers: buildProxyHeaders(request),
    body: request.body,
    redirect: "manual",
  });

  return rewriteResponse(request, response, target);
}
