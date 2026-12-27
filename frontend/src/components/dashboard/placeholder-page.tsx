import {
  RoleDashboard,
  type DashboardNavigationItem,
  type DashboardRole,
} from "@/components/dashboard/role-dashboard";

type DashboardPlaceholderPageProps = {
  allowedRoles: DashboardRole[];
  eyebrow: string;
  title: string;
  description: string;
  navigationItems: DashboardNavigationItem[];
  activeHref: string;
};

export function DashboardPlaceholderPage({
  allowedRoles,
  eyebrow,
  title,
  description,
  navigationItems,
  activeHref,
}: DashboardPlaceholderPageProps) {
  return (
    <RoleDashboard
      allowedRoles={allowedRoles}
      eyebrow={eyebrow}
      title={title}
      description={description}
      navigationItems={navigationItems}
      activeHref={activeHref}
      sections={[
        {
          title: "Page structure ready",
          description: "This page is a layout placeholder. Data and actions will be added when the supporting service is implemented.",
        },
      ]}
    />
  );
}
