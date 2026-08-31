import { PREFIX } from "../lib/config";
import { normalizeTarget } from "../proxy/normalize";
import { preflightResponse } from "../middleware/response";
import { proxy } from "../proxy/proxy";

const HOMEPAGE_HTML = `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>fileproxy</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
       font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f6f7f9}
  .card{background:#fff;padding:24px 28px;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.08);width:min(520px,92vw)}
  h1{font-size:18px;margin:0 0 14px;color:#111}
  form{display:flex;gap:8px}
  input{flex:1;padding:10px 12px;border:1px solid #d0d4d9;border-radius:8px;font-size:14px;outline:none}
  input:focus{border-color:#2563eb}
  button{padding:10px 18px;border:0;border-radius:8px;background:#2563eb;color:#fff;font-size:14px;cursor:pointer}
  button:hover{background:#1d4ed8}
</style>
</head>
<body>
  <div class="card">
    <h1>fileproxy</h1>
    <form id="f">
      <input id="url" type="text" placeholder="粘贴链接，如 https://github.com/..." autofocus>
      <button type="submit">跳转</button>
    </form>
  </div>
  <script>
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('url').value.trim();
      if (v) location.href = location.origin + '/' + v;
    });
  </script>
</body>
</html>`;

async function handleRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);

  // CORS preflight.
  if (
    request.method === "OPTIONS" &&
    request.headers.has("access-control-request-headers")
  ) {
    return preflightResponse(request);
  }

  // The part of the path after PREFIX is the target URL. Cloudflare collapses
  // "//" into "/", so restore the scheme separator.
  let target = url.pathname.slice(PREFIX.length) + url.search;
  target = target.replace(/^https?:\/+/, (m) =>
    m.toLowerCase().startsWith("https") ? "https://" : "http://",
  );

  // Root: serve the homepage.
  if (target === "" || target === "/") {
    return new Response(HOMEPAGE_HTML, {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }

  return proxy(request, normalizeTarget(target));
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    return handleRequest(request).catch((err) => {
      return new Response("cfworker error:\n" + (err?.stack || String(err)), {
        status: 502,
      });
    });
  },
} satisfies ExportedHandler<Env>;
