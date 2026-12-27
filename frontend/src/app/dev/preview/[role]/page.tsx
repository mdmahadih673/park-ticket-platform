import { notFound } from "next/navigation";
import { SuperAdminOverview } from "@/app/admin/page";
import { RoleDashboard, type DashboardRole } from "@/components/dashboard/role-dashboard";

const previews: Record<DashboardRole, {
  eyebrow: string;
  title: string;
  description: string;
  sections: { title: string; description: string }[];
}> = {
  CUSTOMER: {
    eyebrow: "Customer dashboard",
    title: "Your bookings",
    description: "Review your park visits and ticket details in one place.",
    sections: [
      { title: "Bookings", description: "Your individual and group park bookings will be listed here." },
      { title: "Tickets", description: "Confirmed ticket details and entry credentials will be available here." },
    ],
  },
  PARK_STAFF: {
    eyebrow: "Park staff dashboard",
    title: "Gate operations",
    description: "A focused workspace for Park Staff responsible for checking park entry tickets.",
    sections: [
      { title: "Ticket verification", description: "The approved QR verification workflow will be available here when the gate API is connected." },
      { title: "Entry results", description: "Verification outcomes will be shown here after the gate service is available." },
    ],
  },
  SHOP_OWNER: {
    eyebrow: "Shop workspace",
    title: "Manage your shop",
    description: "A business dashboard for products, employees, inventory, pricing, and sales belonging to your shop.",
    sections: [
      { title: "Products and stock", description: "Manage your own products, inventory, stock, and pricing after shop services are connected." },
      { title: "Employees and sales", description: "Your employee records and sales history will stay within your shop workspace." },
      { title: "Monthly fee", description: "View this shop's applicable monthly fee and payment information when fee services are connected." },
    ],
  },
  ENTERTAINMENT_OPERATOR: {
    eyebrow: "Entertainment center workspace",
    title: "Manage your entertainment center",
    description: "A separate business dashboard for activities, services, bookings, schedules, employees, and sales belonging to your entertainment center.",
    sections: [
      { title: "Activities and schedules", description: "Manage your own activities, services, schedules, availability, and ticket pricing after entertainment services are connected." },
      { title: "Bookings and sales", description: "Your entertainment bookings, ticket sales, and sales history will stay within this business workspace." },
      { title: "Employees and operations", description: "Manage this entertainment center's employees and business operations in its separate workspace." },
      { title: "Monthly fee", description: "View this center's applicable monthly fee and payment information when fee services are connected." },
    ],
  },
  PRIMARY_PARK_MANAGER: {
    eyebrow: "Park management",
    title: "Park operations",
    description: "Manage the single park's entry operations and approved park-level responsibilities.",
    sections: [
      { title: "Daily entry and capacity", description: "General entrance pricing, daily opening, capacity, and attendance belong to Park Management." },
      { title: "Park Staff", description: "Park Staff account management and gate operations belong to the park workspace." },
      { title: "Independent operators", description: "Review operator status and manage each business's fixed monthly fee, payment history, and agreement information. Business operations and sales remain separate." },
    ],
  },
  SUPER_ADMIN: {
    eyebrow: "Platform administration",
    title: "Park platform",
    description: "A platform-level workspace for the confirmed Super Admin responsibilities.",
    sections: [
      { title: "Park setup", description: "Platform-level park setup information will be available here." },
      { title: "Primary Park Manager", description: "The designated Park Manager account and platform settings belong to this workspace." },
    ],
  },
};

type PreviewPageProps = { params: Promise<{ role: string }> };

export default async function DeveloperDashboardPreviewPage({ params }: PreviewPageProps) {
  if (process.env.NODE_ENV !== "development") notFound();

  const { role: requestedRole } = await params;
  if (!Object.hasOwn(previews, requestedRole)) notFound();

  const role = requestedRole as DashboardRole;
  if (role === "SUPER_ADMIN") return <SuperAdminOverview preview />;

  const preview = previews[role];

  return (
    <RoleDashboard
      allowedRoles={[role]}
      previewRole={role}
      navigationItems={[{ label: "Overview", href: `/dev/preview/${role}` }]}
      eyebrow={preview.eyebrow}
      title={preview.title}
      description={preview.description}
      sections={preview.sections}
    />
  );
}
