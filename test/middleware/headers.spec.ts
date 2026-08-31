import { describe, it, expect } from "vitest";
import { buildProxyHeaders, safeOrigin } from "../../src/middleware/headers";

describe("buildProxyHeaders", () => {
  it("strips hop-by-hop and Cloudflare-internal headers", () => {
    const req = new Request("https://worker.dev/https://github.com/a/b/c", {
      headers: {
        host: "x",
        "cf-connecting-ip": "1.2.3.4",
        "x-keep": "1",
      },
    });
    const headers = buildProxyHeaders(req);

    expect(headers.has("host")).toBe(false);
    expect(headers.has("cf-connecting-ip")).toBe(false);
    expect(headers.get("x-keep")).toBe("1");
  });

  it("trims the proxy prefix from the referer", () => {
    const req = new Request("https://worker.dev/https://github.com/a/b/c", {
      headers: { referer: "https://worker.dev/https://github.com/a/b/c" },
    });
    const headers = buildProxyHeaders(req);

    expect(headers.get("referer")).toBe("https://github.com/a/b/c");
  });
});

describe("safeOrigin", () => {
  it("returns the origin for a valid referer", () => {
    expect(safeOrigin("https://app.test/x")).toBe("https://app.test");
  });

  it("returns null for an invalid or missing referer", () => {
    expect(safeOrigin("not a url")).toBeNull();
    expect(safeOrigin(null)).toBeNull();
  });
});
