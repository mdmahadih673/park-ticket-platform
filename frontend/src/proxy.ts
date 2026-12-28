import { NextResponse, type NextRequest } from "next/server";
import { getProxyEnv } from "@/shared/config/env";

const dashboardForRole: Record<string, string> = {
  CUSTOMER: "/my-bookings",
  PARK_STAFF: "/staff/gate",
  SHOP_OWNER: "/operator",
  ENTERTAINMENT_OPERATOR: "/operator",
  PRIMARY_PARK_MANAGER: "/manager",
  SUPER_ADMIN: "/admin",
};

function allowedRoles(pathname: string): string[] {
  if (pathname === "/profile") return Object.keys(dashboardForRole);
  if (pathname === "/my-bookings") return ["CUSTOMER"];
  if (pathname === "/staff/gate") return ["PARK_STAFF"];
  if (pathname === "/operator" || pathname.startsWith("/operator/")) {
    return ["SHOP_OWNER", "ENTERTAINMENT_OPERATOR"];
  }
  if (pathname === "/manager" || pathname.startsWith("/manager/")) {
    return ["PRIMARY_PARK_MANAGER"];
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return ["SUPER_ADMIN"];
  return [];
}

export async function proxy(request: NextRequest) {
  const allowed = allowedRoles(request.nextUrl.pathname);
  if (allowed.length === 0) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  const cookie = request.headers.get("cookie");
  if (!cookie) return NextResponse.redirect(loginUrl);

  try {
    const { BACKEND_API_URL } = getProxyEnv();
    const response = await fetch(
      `${BACKEND_API_URL.replace(/\/$/, "")}/api/auth/get-session`,
      { headers: { cookie, accept: "application/json" }, cache: "no-store" },
    );
    if (!response.ok) return NextResponse.redirect(loginUrl);

    const session = await response.json() as {
      user?: { role?: string; is_active?: boolean };
    } | null;
    const role = session?.user?.role;
    if (!role || session?.user?.is_active === false) {
      return NextResponse.redirect(loginUrl);
    }
    if (!allowed.includes(role)) {
      return NextResponse.redirect(new URL(dashboardForRole[role] ?? "/", request.url));
    }

    return NextResponse.next();
  } catch {
    return new NextResponse("Authentication service is unavailable.", { status: 503 });
  }
}

export const config = {
  matcher: [
    "/profile",
    "/my-bookings/:path*",
    "/staff/gate/:path*",
    "/operator/:path*",
    "/manager/:path*",
    "/admin/:path*",
  ],
};
