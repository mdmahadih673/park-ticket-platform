import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function ManagerCapacityPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["PRIMARY_PARK_MANAGER"]}
      eyebrow="Park management"
      title="Capacity and entry"
      description="This page is reserved for the documented park capacity and general entry settings."
      navigationItems={[
        { label: "Overview", href: "/manager" },
        { label: "Capacity and entry", href: "/manager/capacity" },
        { label: "Operators", href: "/manager/operators" },
        { label: "Park Staff", href: "/manager/staff" },
      ]}
      activeHref="/manager/capacity"
    />
  );
}
