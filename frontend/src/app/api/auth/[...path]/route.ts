import type { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/shared/http/backend-proxy";

async function proxyAuthCallback(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  return proxyBackendRequest(request, ["api", "auth", ...path].join("/"));
}

export const GET = proxyAuthCallback;
export const POST = proxyAuthCallback;
export const OPTIONS = proxyAuthCallback;
