import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function AdminSettingsPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["SUPER_ADMIN"]}
      eyebrow="Platform administration"
      title="Platform settings"
      description="This page is reserved for the documented platform-wide settings workspace."
      navigationItems={[
        { label: "Park setup", href: "/admin/park" },
        { label: "Park Manager", href: "/admin/manager" },
        { label: "Platform settings", href: "/admin/settings" },
      ]}
      activeHref="/admin/settings"
    />
  );
}
