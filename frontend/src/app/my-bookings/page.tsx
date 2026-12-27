import { RoleDashboard } from "@/components/dashboard/role-dashboard";

export default function CustomerDashboardPage() {
  return (
    <RoleDashboard
      allowedRoles={["CUSTOMER"]}
      eyebrow="Customer dashboard"
      title="Your bookings"
      description="Review your park visits and ticket details in one place."
      sections={[
        { title: "Bookings", description: "Your individual and group park bookings will be listed here." },
        { title: "Tickets", description: "Confirmed ticket details and entry credentials will be available here." },
      ]}
    />
  );
}
