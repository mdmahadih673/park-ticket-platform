import { RoleDashboard, type DashboardRole } from "@/components/dashboard/role-dashboard";

type DashboardPlaceholderPageProps = {
  allowedRoles: DashboardRole[];
  eyebrow: string;
  title: string;
  description: string;
};

export function DashboardPlaceholderPage({
  allowedRoles,
  eyebrow,
  title,
  description,
}: DashboardPlaceholderPageProps) {
  return (
    <RoleDashboard
      allowedRoles={allowedRoles}
      eyebrow={eyebrow}
      title={title}
      description={description}
      sections={[
        {
          title: "Page structure ready",
          description: "This page is a layout placeholder. Data and actions will be added when the supporting service is implemented.",
        },
      ]}
    />
  );
}
