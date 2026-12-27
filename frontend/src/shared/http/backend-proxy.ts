import { type NextRequest, NextResponse } from "next/server";
import { getProxyEnv } from "@/shared/config/env";
import { API_ERROR_CODES } from "@/shared/constants/errors";

const forwardedRequestHeaders = [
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

export async function proxyBackendRequest(
  request: NextRequest,
  targetPath: string,
): Promise<NextResponse> {
  const { BACKEND_API_URL } = getProxyEnv();
  const targetUrl = new URL(`${BACKEND_API_URL.replace(/\/$/, "")}/${targetPath}`);
  targetUrl.search = request.nextUrl.search;

  const headers = new Headers();
  for (const headerName of forwardedRequestHeaders) {
    const value = request.headers.get(headerName);
    if (value) headers.set(headerName, value);
  }

  const body = request.method === "GET" || request.method === "HEAD"
    ? undefined
    : await request.arrayBuffer();

  try {
    const backendResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      redirect: "manual",
      ...(body && body.byteLength > 0 ? { body } : {}),
    });
    const responseHeaders = new Headers();
    const contentType = backendResponse.headers.get("content-type");
    const location = backendResponse.headers.get("location");
    if (contentType) responseHeaders.set("content-type", contentType);
    if (location) responseHeaders.set("location", location);
    for (const cookie of backendResponse.headers.getSetCookie?.() ?? []) {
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
