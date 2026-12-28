import { RoleDashboard } from "@/components/dashboard/role-dashboard";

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
      sections={[
        {
          title: "Current assignment",
          description: "The current Primary Park Manager cannot be displayed because no manager-read endpoint is implemented.",
        },
        {
          title: "Assignment workflow",
          description: "The documented initial provisioning contract creates the manager with the park. A manager assignment or reassignment interface is not available in the current backend.",
        },
      ]}
    />
  );
}
