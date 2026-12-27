import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function OperatorProfilePlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["SHOP_OWNER", "ENTERTAINMENT_OPERATOR"]}
      eyebrow="Business workspace"
      title="Business profile"
      description="This profile area is scoped to the signed-in operator account. Its data and actions are not connected yet."
      navigationItems={[
        { label: "Overview", href: "/operator" },
        { label: "Business profile", href: "/operator/profile" },
      ]}
      activeHref="/operator/profile"
    />
  );
}
