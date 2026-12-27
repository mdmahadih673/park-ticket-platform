import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function AdminManagerPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["SUPER_ADMIN"]}
      eyebrow="Platform administration"
      title="Primary Park Manager"
      description="This page is reserved for the documented platform-level Manager assignment workflow."
      navigationItems={[
        { label: "Park setup", href: "/admin/park" },
        { label: "Park Manager", href: "/admin/manager" },
        { label: "Platform settings", href: "/admin/settings" },
      ]}
      activeHref="/admin/manager"
    />
  );
}
