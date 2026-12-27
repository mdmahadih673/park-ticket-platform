"use client";

import { RoleDashboard } from "@/components/dashboard/role-dashboard";
import { authClient } from "@/lib/auth-client";

const shopSections = [
  { title: "Products and stock", description: "Manage your own products, inventory, stock, and pricing after shop services are connected." },
  { title: "Employees and sales", description: "Your employee records and sales history will stay within your shop workspace." },
  { title: "Monthly fee", description: "View this shop's applicable monthly fee and payment information when fee services are connected." },
];

const entertainmentSections = [
  { title: "Activities and schedules", description: "Manage your own activities, services, schedules, availability, and ticket pricing after entertainment services are connected." },
  { title: "Bookings and sales", description: "Your entertainment bookings, ticket sales, and sales history will stay within this business workspace." },
  { title: "Employees and operations", description: "Manage this entertainment center's employees and business operations in its separate workspace." },
  { title: "Monthly fee", description: "View this center's applicable monthly fee and payment information when fee services are connected." },
];

export function OperatorDashboard() {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;
  const isShop = role === "SHOP_OWNER";

  return (
    <RoleDashboard
      allowedRoles={["SHOP_OWNER", "ENTERTAINMENT_OPERATOR"]}
      eyebrow={isShop ? "Shop workspace" : "Entertainment center workspace"}
      title={isShop ? "Manage your shop" : "Manage your entertainment center"}
      description={isShop
        ? "A business dashboard for products, employees, inventory, pricing, and sales belonging to your shop."
        : "A separate business dashboard for activities, services, bookings, schedules, employees, and sales belonging to your entertainment center."}
      navigationItems={[
        { label: "Overview", href: "/operator" },
        { label: isShop ? "Shop profile" : "Entertainment profile", href: "/operator/profile" },
      ]}
      sections={isShop ? shopSections : entertainmentSections}
    />
  );
}
