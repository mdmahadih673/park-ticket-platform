import { RoleDashboard } from "@/components/dashboard/role-dashboard";

const navigationItems = [
  { label: "Overview", href: "/admin" },
  { label: "Park setup", href: "/admin/park" },
  { label: "Primary Park Manager", href: "/admin/manager" },
  { label: "Platform settings", href: "/admin/settings" },
];

export default function SuperAdminProfilePage() {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      superAdminLayout
      showProfile
      eyebrow="Platform administration"
      title="My profile"
      description="View the account details for your Super Admin sign-in."
      navigationItems={navigationItems}
      activeHref="/admin/profile"
      sections={[]}
    />
  );
}
