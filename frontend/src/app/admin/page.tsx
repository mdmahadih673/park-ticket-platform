import { AdminApiStatus } from "@/app/admin/admin-api-status";
import { RoleDashboard } from "@/components/dashboard/role-dashboard";

const navigationItems = [
  { label: "Overview", href: "/admin" },
  { label: "Park setup", href: "/admin/park" },
  { label: "Primary Park Manager", href: "/admin/manager" },
  { label: "Platform settings", href: "/admin/settings" },
];

export function SuperAdminOverview({ preview = false }: { preview?: boolean }) {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      superAdminLayout
      {...(preview ? { previewRole: "SUPER_ADMIN" as const } : {})}
      eyebrow="Platform administration"
      title="Platform overview"
      description="Review single-park setup, the designated Park Manager, and platform service availability."
      navigationItems={navigationItems}
      activeHref="/admin"
      statusContent={<AdminApiStatus />}
      sections={[
        {
          title: "Single-park setup",
          description: "Park details and the documented setup fields are available in Park setup. Live setup data is not connected yet.",
        },
        {
          title: "Primary Park Manager",
          description: "Manager assignment status cannot be loaded until a Super Admin manager-read API is implemented.",
        },
        {
          title: "Platform settings",
          description: "The settings API contract exists, but the backend service and setting fields are not implemented.",
        },
      ]}
    />
  );
}

export default function SuperAdminDashboardPage() {
  return <SuperAdminOverview />;
}
