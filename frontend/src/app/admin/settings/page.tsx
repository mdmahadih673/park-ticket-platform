import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function AdminSettingsPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["SUPER_ADMIN"]}
      eyebrow="Platform administration"
      title="Platform settings"
      description="This page is reserved for the documented platform-wide settings workspace."
    />
  );
}
