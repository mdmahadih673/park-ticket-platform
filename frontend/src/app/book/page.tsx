import { DashboardPlaceholderPage } from "@/components/dashboard/placeholder-page";

export default function BookingPlaceholderPage() {
  return (
    <DashboardPlaceholderPage
      allowedRoles={["CUSTOMER"]}
      eyebrow="Customer workspace"
      title="Ticket booking"
      description="The booking page layout is ready for the approved booking flow."
      navigationItems={[
        { label: "My bookings", href: "/my-bookings" },
        { label: "Book tickets", href: "/book" },
      ]}
      activeHref="/book"
    />
  );
}
