import { connection } from "next/server";
import { getApiOrigin } from "@/lib/api-origin";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function buildUpstreamHeaders(request: Request, sourceUrl: URL): Headers {
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  headers.set("x-forwarded-host", sourceUrl.host);
  headers.set("x-forwarded-proto", sourceUrl.protocol.replace(":", ""));
  return headers;
}

function buildResponseHeaders(upstream: Response): Headers {
  const headers = new Headers();
  for (const [key, value] of upstream.headers) {
    if (key.toLowerCase() === "set-cookie") continue;
    if (HOP_BY_HOP_HEADERS.has(key.toLowerCase())) continue;
    headers.append(key, value);
  }

  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : [];
  for (const cookie of setCookies) {
    headers.append("set-cookie", cookie);
  }
  return headers;
}

/**
 * Request-time `/api/*` proxy to Express. Keeping the proxy in a route handler
 * instead of a build-time Next rewrite means API_URL is read at runtime, so a
 * deployment builds without it and the backend origin can change without a
 * rebuild. Cookies and Better Auth callbacks stay first-party on the app origin.
 */
async function proxy(request: Request): Promise<Response> {
  await connection();

  const origin = getApiOrigin();
  if (!origin) {
    return Response.json(
      {
        error: {
          code: "API_NOT_CONFIGURED",
          message: "API_URL is not configured on the client server.",
        },
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const sourceUrl = new URL(request.url);
  const targetUrl = new URL(`${origin}${sourceUrl.pathname}${sourceUrl.search}`);
  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";

  const requestInit: RequestInit = {
    method,
    headers: buildUpstreamHeaders(request, sourceUrl),
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
    cache: "no-store",
  };
  const canRetry = method === "GET" || method === "HEAD";

  let upstream: Response | null = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      upstream = await fetch(targetUrl, requestInit);
      break;
    } catch {
      if (!canRetry || attempt === 2) break;
      // One quick retry for idempotent reads when the upstream briefly drops
      // a connection during a cold start; mutations are never replayed.
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  if (!upstream) {
    return Response.json(
      {
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "The API server could not be reached.",
        },
      },
      {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: buildResponseHeaders(upstream),
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
export const HEAD = proxy;
