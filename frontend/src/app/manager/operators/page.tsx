import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function ManagerOperatorsPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["PRIMARY_PARK_MANAGER"]}
      eyebrow="Park management"
      title="Independent operators"
      description="This page is reserved for the documented operator review and park-level oversight workspace."
      navigationItems={[
        { label: "Overview", href: "/manager" },
        { label: "Capacity and entry", href: "/manager/capacity" },
        { label: "Operators", href: "/manager/operators" },
        { label: "Park Staff", href: "/manager/staff" },
      ]}
      activeHref="/manager/operators"
    />
  );
}
