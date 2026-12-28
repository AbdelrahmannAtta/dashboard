import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ROOT_SEGMENTS = new Set(["company", "uploads"]);
const UPSTREAM_TIMEOUT_MS = 15000;

function getBackendConfig() {
  const baseUrl = (
    process.env.QREVO_API_URL ||
    process.env.BACKEND_API_URL ||
    "https://api.qrevo.net"
  ).replace(/\/+$/, "");
  const companyAdminKey = process.env.COMPANY_ADMIN_KEY?.trim() || "";
  const defaultAdminActor = process.env.QREVO_ADMIN_ACTOR?.trim() || "Ziad";
  return { baseUrl, companyAdminKey, defaultAdminActor };
}

function tryParseJson(raw: string): unknown | null {
  if (!raw || !raw.trim()) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isConnectTimeoutError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const cause = (err as Error & { cause?: { code?: string } }).cause;
  return cause?.code === "UND_ERR_CONNECT_TIMEOUT";
}

async function fetchUpstreamWithTimeout(
  url: string,
  init: Omit<RequestInit, "signal">,
  method: string
): Promise<Response> {
  const maxAttempts = method === "GET" ? 2 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
    try {
      return await fetch(url, {
        ...init,
        cache: "no-store",
        signal: controller.signal,
      });
    } catch (err) {
      if (attempt < maxAttempts && isConnectTimeoutError(err)) {
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error("Upstream fetch exhausted retries.");
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const startTime = Date.now();
  const { path } = await context.params;
  const segments = path ?? [];

  if (segments.length === 0 || !ALLOWED_ROOT_SEGMENTS.has(segments[0])) {
    return NextResponse.json(
      {
        message: "Unsupported backend route.",
        error: "Bad Request",
        statusCode: 400,
      },
      { status: 400 }
    );
  }

  const { baseUrl, companyAdminKey, defaultAdminActor } = getBackendConfig();

  if (!companyAdminKey) {
    console.error(
      `[qrevo-proxy] ${request.method} /${segments.join("/")} -> 500 (COMPANY_ADMIN_KEY is missing or empty in server environment)`
    );
    return NextResponse.json(
      {
        message:
          "Server configuration error: COMPANY_ADMIN_KEY is not configured. Set COMPANY_ADMIN_KEY in .env.local or Vercel environment variables.",
        error: "Internal Server Error",
        statusCode: 500,
      },
      { status: 500 }
    );
  }

  const targetPath = segments.map(encodeURIComponent).join("/");
  const search = request.nextUrl.search || "";
  const targetUrl = `${baseUrl}/${targetPath}${search}`;

  const incomingAdmin = request.headers.get("x-company-admin")?.trim();
  const incomingContentType = request.headers.get("content-type") || "";
  const isMultipart = incomingContentType.toLowerCase().includes("multipart/form-data");

  const headers: Record<string, string> = {
    "x-company-key": companyAdminKey,
    "x-company-admin": incomingAdmin || defaultAdminActor,
    Accept: "application/json",
  };

  let body: BodyInit | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (isMultipart) {
      try {
        body = await request.formData();
      } catch {
        body = undefined;
      }
    } else {
      headers["Content-Type"] = incomingContentType || "application/json";
      try {
        const textBody = await request.text();
        body = textBody.length > 0 ? textBody : undefined;
      } catch {
        body = undefined;
      }
    }
  }

  try {
    const upstream = await fetchUpstreamWithTimeout(
      targetUrl,
      {
        method: request.method,
        headers,
        body,
      },
      request.method
    );

    const durationMs = Date.now() - startTime;
    const contentType = upstream.headers.get("content-type") || "";
    const rawText = await upstream.text();
    const parsedJson = tryParseJson(rawText);

    if (!upstream.ok) {
      const preview = rawText.slice(0, 500).replace(/\s+/g, " ");
      console.error(
        `[qrevo-proxy] ${request.method} /${targetPath}${search} -> upstream HTTP ${upstream.status} (${durationMs}ms) body=${preview}`
      );
    } else {
      console.info(
        `[qrevo-proxy] ${request.method} /${targetPath}${search} -> ${upstream.status} (${durationMs}ms)`
      );
    }

    if (parsedJson !== null) {
      return NextResponse.json(parsedJson, { status: upstream.status });
    }

    if (contentType.includes("application/json")) {
      return NextResponse.json(
        {
          message:
            rawText ||
            `Upstream returned HTTP ${upstream.status} with an empty or non-JSON body.`,
          error: upstream.statusText || "Upstream Error",
          statusCode: upstream.status,
        },
        { status: upstream.status }
      );
    }

    return NextResponse.json(
      {
        message:
          rawText.slice(0, 300) ||
          `Upstream returned HTTP ${upstream.status} (${upstream.statusText}).`,
        error: upstream.statusText || "Upstream Error",
        statusCode: upstream.status,
      },
      { status: upstream.status }
    );
  } catch (err) {
    const durationMs = Date.now() - startTime;
    const isTimeout =
      err instanceof Error &&
      (err.name === "AbortError" || err.name === "TimeoutError");

    if (isTimeout) {
      console.error(
        `[qrevo-proxy] ${request.method} /${targetPath}${search} -> 504 Timeout after ${durationMs}ms`
      );
      return NextResponse.json(
        {
          message: `Upstream QREVO backend timed out after ${UPSTREAM_TIMEOUT_MS / 1000}s.`,
          error: "Gateway Timeout",
          statusCode: 504,
        },
        { status: 504 }
      );
    }

    const message =
      err instanceof Error ? err.message : "Failed to reach QREVO backend.";
    console.error(
      `[qrevo-proxy] ${request.method} /${targetPath}${search} -> 502 Network Error (${durationMs}ms): ${message}`
    );
    return NextResponse.json(
      {
        message,
        error: "Bad Gateway",
        statusCode: 502,
      },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, context);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleProxy(request, context);
}
