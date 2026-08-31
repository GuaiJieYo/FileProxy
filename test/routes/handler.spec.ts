import { describe, it, expect, vi } from "vitest";
import { env, createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import worker from "../../src/routes/handler";

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

describe("handler", () => {
  it("root path returns the homepage", async () => {
    const req = new IncomingRequest("https://worker.dev/");
    const ctx = createExecutionContext();
    const res = await worker.fetch(req, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const body = await res.text();
    expect(body).toContain(`id="url"`);
    expect(body).toContain(`<button`);
  });

  it("OPTIONS preflight returns 204", async () => {
    const req = new IncomingRequest("https://worker.dev/", {
      method: "OPTIONS",
      headers: { "access-control-request-headers": "x" },
    });
    const ctx = createExecutionContext();
    const res = await worker.fetch(req, env, ctx);
    await waitOnExecutionContext(ctx);
    expect(res.status).toBe(204);
  });

  it("proxies the upstream and rewrites 3xx locations to stay in-proxy", async () => {
    const fakeUpstream = new Response("redirected-body", {
      status: 302,
      headers: { location: "/login" },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => fakeUpstream),
    );

    try {
      const req = new IncomingRequest(
        "https://worker.dev/https://github.com/a/b/releases/download/v1/f.zip",
      );
      const ctx = createExecutionContext();
      const res = await worker.fetch(req, env, ctx);
      await waitOnExecutionContext(ctx);

      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("/https://github.com/login");
      expect(await res.text()).toBe("redirected-body");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("returns 400 for an invalid target", async () => {
    const req = new IncomingRequest("https://worker.dev/ftp://example.com/x");
    const ctx = createExecutionContext();
    const res = await worker.fetch(req, env, ctx);
    await waitOnExecutionContext(ctx);

    expect(res.status).toBe(400);
  });
});
