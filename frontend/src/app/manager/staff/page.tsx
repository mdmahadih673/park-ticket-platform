import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function ManagerStaffPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["PRIMARY_PARK_MANAGER"]}
      eyebrow="Park management"
      title="Park Staff"
      description="This page is reserved for the documented Park Staff account workspace."
      navigationItems={[
        { label: "Overview", href: "/manager" },
        { label: "Capacity and entry", href: "/manager/capacity" },
        { label: "Operators", href: "/manager/operators" },
        { label: "Park Staff", href: "/manager/staff" },
      ]}
      activeHref="/manager/staff"
    />
  );
}
