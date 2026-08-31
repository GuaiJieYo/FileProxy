// Route prefix. If your custom route is example.com/gh/*, set PREFIX to "/gh/".
// A missing trailing slash here WILL break requests — keep it exact.
export const PREFIX = "/";

export const ALLOWED_METHODS = "GET,POST,PUT,PATCH,TRACE,DELETE,HEAD,OPTIONS";

// GitHub "blob" file URLs are rewritten to "raw" so the proxy fetches the raw
// file content instead of the HTML page.
export const BLOB_RE =
  /^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:blob)\/.*$/i;

// Headers that must not be forwarded to / from the upstream.
export const HOP_BY_HOP = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "cf-connecting-ip",
  "cf-ray",
];

export const REDIRECT_STATUS: readonly number[] = [301, 302, 303, 307, 308];
