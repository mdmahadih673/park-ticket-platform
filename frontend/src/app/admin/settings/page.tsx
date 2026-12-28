import { RoleDashboard } from "@/components/dashboard/role-dashboard";

const navigationItems = [
  { label: "Overview", href: "/admin" },
  { label: "Park setup", href: "/admin/park" },
  { label: "Primary Park Manager", href: "/admin/manager" },
  { label: "Platform settings", href: "/admin/settings" },
];

export default function AdminSettingsPlaceholderPage() {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      superAdminLayout
      eyebrow="Platform administration"
      title="Platform settings"
      description="Review the platform settings contract and current service availability."
      navigationItems={navigationItems}
      activeHref="/admin/settings"
      sections={[
        {
          title: "Settings service unavailable",
          description: "The API documentation lists GET and PATCH settings operations, but there is no implemented backend route or defined settings field schema. No values or edit controls are shown.",
        },
      ]}
    />
  );
}
