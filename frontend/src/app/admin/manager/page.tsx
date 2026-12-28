import { RoleDashboard } from "@/components/dashboard/role-dashboard";
import { AdminParkRecords } from "@/app/admin/admin-park-records";

const navigationItems = [
  { label: "Overview", href: "/admin" },
  { label: "Park setup", href: "/admin/park" },
  { label: "Primary Park Manager", href: "/admin/manager" },
  { label: "Platform settings", href: "/admin/settings" },
];

export default function AdminManagerPlaceholderPage() {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      superAdminLayout
      eyebrow="Platform administration"
      title="Primary Park Manager"
      description="Review the designated manager assignment for the single park."
      navigationItems={navigationItems}
      activeHref="/admin/manager"
      statusContent={<AdminParkRecords managersOnly />}
      sections={[]}
    />
  );
}
