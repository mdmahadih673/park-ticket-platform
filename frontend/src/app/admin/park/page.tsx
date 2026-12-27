import { RoleDashboard } from "@/components/dashboard/role-dashboard";

export default function SuperAdminDashboardPage() {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      eyebrow="Platform administration"
      title="Platform overview"
      description="A platform-level workspace for the documented single-park setup and system-wide settings."
      sections={[
        { title: "Single-park provisioning", description: "Provisioning the platform's single park is a Super Admin responsibility." },
        { title: "Primary Park Manager", description: "Assigning the Primary Park Manager belongs to platform administration." },
        { title: "Platform settings", description: "Platform-wide settings are managed here; day-to-day park operations stay with Park Management." },
      ]}
    />
  );
}
