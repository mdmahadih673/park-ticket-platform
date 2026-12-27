import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function AdminManagerPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["SUPER_ADMIN"]}
      eyebrow="Platform administration"
      title="Primary Park Manager"
      description="This page is reserved for the documented platform-level Manager assignment workflow."
    />
  );
}
