import { RoleDashboard } from "@/components/dashboard/role-dashboard";

const navigationItems = [
  { label: "Overview", href: "/admin" },
  { label: "Park setup", href: "/admin/park" },
  { label: "Primary Park Manager", href: "/admin/manager" },
  { label: "Platform settings", href: "/admin/settings" },
];

export default function SuperAdminParkSetupPage() {
  return (
    <RoleDashboard
      allowedRoles={["SUPER_ADMIN"]}
      superAdminLayout
      eyebrow="Single-park setup"
      title="Park setup"
      description="Review the documented setup fields for the platform's single park."
      navigationItems={navigationItems}
      activeHref="/admin/park"
      sections={[
        {
          title: "Park details",
          description: "The setup contract covers park name, description, operating hours, and general entrance ticket price in BDT. No current park record can be loaded because the backend Admin service is not implemented.",
        },
        {
          title: "Provisioning",
          description: "The documented flow provisions the park and creates its Primary Park Manager together. The route and service are not available in the current backend, so setup cannot be submitted here.",
        },
      ]}
    />
  );
}
