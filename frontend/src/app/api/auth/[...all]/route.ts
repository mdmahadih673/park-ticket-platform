import type { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/shared/http/backend-proxy";

async function proxyAuthCallback(
  request: NextRequest,
  context: { params: Promise<{ all: string[] }> },
) {
  const { all } = await context.params;
  return proxyBackendRequest(request, ["api/auth", ...all].join("/"));
}

export const GET = proxyAuthCallback;
export const POST = proxyAuthCallback;
