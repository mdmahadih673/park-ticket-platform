import { RoleDashboard } from "@/components/dashboard/role-dashboard";

export default function ParkStaffDashboardPage() {
  return (
    <RoleDashboard
      allowedRoles={["PARK_STAFF"]}
      eyebrow="Park staff dashboard"
      title="Gate operations"
      description="A focused workspace for Park Staff responsible for checking park entry tickets."
      navigationItems={[{ label: "Gate verification", href: "/staff/gate" }]}
      sections={[
        { title: "Ticket verification", description: "The approved QR verification workflow will be available here when the gate API is connected." },
        { title: "Entry results", description: "Verification outcomes will be shown here after the gate service is available." },
      ]}
    />
  );
}
