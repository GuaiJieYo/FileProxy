import { describe, it, expect } from "vitest";
import {
  rewriteLocation,
  rewriteResponse,
  preflightResponse,
} from "../../src/middleware/response";

describe("rewriteLocation", () => {
  const target = new URL("https://github.com/a/b/releases/download/v1/f.zip");

  it("prepends PREFIX to an absolute location", () => {
    expect(rewriteLocation("https://github.com/a/b/c", target)).toBe(
      "/https://github.com/a/b/c",
    );
  });

  it("joins a relative location to the target origin", () => {
    expect(rewriteLocation("/a/b/c", target)).toBe(
      "/https://github.com/a/b/c",
    );
  });

  it("keeps a protocol-relative location and adds the scheme", () => {
    expect(rewriteLocation("//other.com/x", target)).toBe(
      "/https://other.com/x",
    );
  });
});

describe("rewriteResponse", () => {
  it("injects CORS headers and strips CSP", async () => {
    const upstream = new Response("body", {
      status: 200,
      headers: {
        "content-security-policy": "default-src 'none'",
        "cross-origin-resource-policy": "same-origin",
        "x-foo": "bar",
      },
    });
    const req = new Request("https://worker.dev/https://github.com/a/b/c", {
      headers: { origin: "https://app.test" },
    });
    const res = rewriteResponse(req, upstream, new URL("https://github.com/a/b/c"));

    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://app.test",
    );
    expect(res.headers.has("content-security-policy")).toBe(false);
    expect(res.headers.has("cross-origin-resource-policy")).toBe(false);
    expect(res.headers.get("x-foo")).toBe("bar");
    expect(await res.text()).toBe("body");
  });
});

describe("preflightResponse", () => {
  it("returns 204 and echoes request-headers", () => {
    const req = new Request("https://worker.dev/", {
      method: "OPTIONS",
      headers: { "access-control-request-headers": "x-custom" },
    });
    const res = preflightResponse(req);

    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-headers")).toBe("x-custom");
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://worker.dev",
    );
  });
});
