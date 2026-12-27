import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function ManagerStaffPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["PRIMARY_PARK_MANAGER"]}
      eyebrow="Park management"
      title="Park Staff"
      description="This page is reserved for the documented Park Staff account workspace."
    />
  );
}
