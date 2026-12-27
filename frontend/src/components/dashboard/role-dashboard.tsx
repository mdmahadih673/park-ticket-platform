"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { LoadingSkeleton } from "@/components/ui/state-feedback";
import { SiteHeader } from "@/components/layout/site-header";
import styles from "./role-dashboard.module.css";

export type DashboardRole =
  | "CUSTOMER"
  | "PARK_STAFF"
  | "SHOP_OWNER"
  | "ENTERTAINMENT_OPERATOR"
  | "PRIMARY_PARK_MANAGER"
  | "SUPER_ADMIN";

export type DashboardSection = {
  title: string;
  description: string;
};

type RoleDashboardProps = {
  allowedRoles: DashboardRole[];
  eyebrow: string;
  title: string;
  description: string;
  sections: DashboardSection[];
};

const roleHome: Record<DashboardRole, string> = {
  CUSTOMER: "/my-bookings",
  PARK_STAFF: "/staff/gate",
  SHOP_OWNER: "/operator",
  ENTERTAINMENT_OPERATOR: "/operator",
  PRIMARY_PARK_MANAGER: "/manager",
  SUPER_ADMIN: "/admin/park",
};

export function RoleDashboard({
  allowedRoles,
  eyebrow,
  title,
  description,
  sections,
}: RoleDashboardProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = session?.user.role as DashboardRole | null | undefined;
  const canView = role ? allowedRoles.includes(role) : false;

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    if (role && !canView) router.replace(roleHome[role] ?? "/");
  }, [canView, isPending, role, router, session]);

  if (isPending || !session || !canView) {
    return <main className={styles.loading}><LoadingSkeleton label="Loading your dashboard" /></main>;
  }

  return (
    <main className={styles.page}>
      <SiteHeader variant="dashboard" />

      <section className={styles.intro} aria-labelledby="dashboard-title">
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 id="dashboard-title">{title}</h1>
        <p className={styles.description}>{description}</p>
      </section>

      <div className={styles.notice} role="status">
        <ShieldAlert size={19} aria-hidden="true" />
        <p>Dashboard data and actions will appear after their approved backend services are connected. No sample or placeholder business data is shown.</p>
      </div>

      <section className={styles.grid} aria-label={`${title} areas`}>
        {sections.map((section) => (
          <article className={styles.card} key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
            <span className={styles.status}>Service connection pending</span>
          </article>
        ))}
      </section>
    </main>
  );
}
