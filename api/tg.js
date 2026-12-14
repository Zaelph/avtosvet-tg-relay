export const config = {
  runtime: "edge",
};

export default async function handler(req) {
  const url = new URL(req.url);
  const path = url.searchParams.get("path") || url.pathname.replace(/^\/+/, "");
  if (!path || !path.startsWith("bot")) {
    return new Response(JSON.stringify({ ok: true, service: "avtosvet-tg-relay" }), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  // Forward strictly to official Telegram Bot API
  const target = new URL(`https://api.telegram.org/${path}`);
  for (const [k, v] of url.searchParams.entries()) {
    if (k !== "path") target.searchParams.append(k, v);
  }

  const init = {
    method: req.method,
    headers: {},
  };
  const ct = req.headers.get("content-type");
  if (ct) init.headers["content-type"] = ct;
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.arrayBuffer();
  }

  const upstream = await fetch(target.toString(), init);
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") || "application/json",
    },
  });
}
