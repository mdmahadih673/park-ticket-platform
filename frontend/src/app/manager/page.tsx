import { RoleDashboard } from "@/components/dashboard/role-dashboard";

export default function PrimaryManagerDashboardPage() {
  return (
    <RoleDashboard
      allowedRoles={["PRIMARY_PARK_MANAGER"]}
      eyebrow="Park management"
      title="Park operations"
      description="Manage the single park's entry operations and approved park-level responsibilities."
      navigationItems={[
        { label: "Overview", href: "/manager" },
        { label: "Capacity and entry", href: "/manager/capacity" },
        { label: "Operators", href: "/manager/operators" },
        { label: "Park Staff", href: "/manager/staff" },
      ]}
      sections={[
        { title: "Daily entry and capacity", description: "General entrance pricing, daily opening, capacity, and attendance belong to Park Management." },
        { title: "Park Staff", description: "Park Staff account management and gate operations belong to the park workspace." },
        { title: "Independent operators", description: "Review operator status and manage each business's fixed monthly fee, payment history, and agreement information. Business operations and sales remain separate." },
      ]}
    />
  );
}
