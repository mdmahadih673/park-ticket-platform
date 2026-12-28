import { RoleDashboard } from "@/components/dashboard/role-dashboard";
import { AdminParkRecords } from "@/app/admin/admin-park-records";

const navigationItems = [
  { label: "Overview", href: "/admin" },
  { label: "Park setup", href: "/admin/park" },
  { label: "Primary Park Manager", href: "/admin/manager" },
  { label: "Platform settings", href: "/admin/settings" },
];

export default function SuperAdminParkSetupPage() {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      superAdminLayout
      eyebrow="Single-park setup"
      title="Park setup"
      description="Review the documented setup fields for the platform's single park."
      navigationItems={navigationItems}
      activeHref="/admin/park"
      statusContent={<AdminParkRecords />}
      sections={[]}
    />
  );
}
