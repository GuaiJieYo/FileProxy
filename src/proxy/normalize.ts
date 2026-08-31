import { BLOB_RE } from "../lib/config";

/**
 * Normalize a target URL string. GitHub `/blob/` paths are rewritten to `/raw/`
 * so the proxy fetches the raw file content rather than the HTML page. Anything
 * else is returned unchanged.
 */
export function normalizeTarget(target: string): string {
  if (BLOB_RE.test(target)) {
    return target.replace("/blob/", "/raw/");
  }
  return target;
}
