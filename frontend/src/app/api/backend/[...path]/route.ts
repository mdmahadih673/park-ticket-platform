import { type NextRequest, NextResponse } from "next/server";
import { getProxyEnv } from "@/shared/config/env";
import { API_ERROR_CODES } from "@/shared/constants/errors";

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "authorization",
  "content-type",
  "cookie",
  "origin",
  "idempotency-key",
  "user-agent",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
] as const;

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { BACKEND_API_URL } = getProxyEnv();
  const { path } = await context.params;
  const targetPath = path.join("/");
  const targetUrl = new URL(`${BACKEND_API_URL.replace(/\/$/, "")}/${targetPath}`);
  targetUrl.search = request.nextUrl.search;

  const headers = new Headers();
  for (const headerName of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(headerName);
    if (value) {
      headers.set(headerName, value);
    }
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const fetchInit: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
    ...(body && body.byteLength > 0 ? { body } : {}),
  };

  try {
    const backendResponse = await fetch(targetUrl, fetchInit);

    const responseHeaders = new Headers();
    const contentType = backendResponse.headers.get("content-type");
    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }
    const location = backendResponse.headers.get("location");
    if (location) {
      responseHeaders.set("location", location);
    }

    const setCookies = backendResponse.headers.getSetCookie?.() ?? [];
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", cookie);
    }

    return new NextResponse(backendResponse.body, {
      status: backendResponse.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: API_ERROR_CODES.INTERNAL_ERROR,
          message: "Unable to reach backend service.",
        },
      },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
