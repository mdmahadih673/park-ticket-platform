"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CircleDashed, Home, LayoutDashboard, UserRound } from "lucide-react";
import Link from "next/link";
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

export type DashboardNavigationItem = {
  label: string;
  href: string;
};

type RoleDashboardProps = {
  allowedRoles: DashboardRole[];
  eyebrow: string;
  title: string;
  description: string;
  sections: DashboardSection[];
  navigationItems?: DashboardNavigationItem[];
  activeHref?: string;
  previewRole?: DashboardRole;
  statusContent?: ReactNode;
  superAdminLayout?: boolean;
  showProfile?: boolean;
};

const roleHome: Record<DashboardRole, string> = {
  CUSTOMER: "/my-bookings",
  PARK_STAFF: "/staff/gate",
  SHOP_OWNER: "/operator",
  ENTERTAINMENT_OPERATOR: "/operator",
  PRIMARY_PARK_MANAGER: "/manager",
  SUPER_ADMIN: "/admin",
};

export function RoleDashboard({
  allowedRoles,
  eyebrow,
  title,
  description,
  sections,
  navigationItems,
  activeHref,
  previewRole,
  statusContent,
  superAdminLayout = false,
  showProfile = false,
}: RoleDashboardProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const isDeveloperPreview = process.env.NODE_ENV === "development" && previewRole !== undefined;
  const role = isDeveloperPreview ? previewRole : session?.user.role as DashboardRole | null | undefined;
  const canView = role ? allowedRoles.includes(role) : false;
  const displayName = session?.user.name?.trim() || session?.user.email || "Your account";
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
  const workspaceItems = navigationItems ?? (role
    ? [{ label: "Overview", href: roleHome[role] }]
    : []);
  const profileHref = superAdminLayout ? "/admin/profile" : "/profile";

  useEffect(() => {
    if (isDeveloperPreview || isPending) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    if (role && !canView) router.replace(roleHome[role] ?? "/");
  }, [canView, isDeveloperPreview, isPending, role, router, session]);

  if (!isDeveloperPreview && (isPending || !session || !canView)) {
    return <main className={styles.loading}><LoadingSkeleton label="Loading your dashboard" /></main>;
  }

  return (
    <main className={superAdminLayout ? `${styles.page} ${styles.superAdminPage}` : styles.page}>
      <SiteHeader
        variant="dashboard"
        {...(superAdminLayout ? { title, profileHref } : {})}
      />
      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Dashboard navigation">
          <div className={styles.sidebarHeading}>
            <span className={styles.sidebarEyebrow}>Workspace</span>
            <strong>{eyebrow}</strong>
          </div>
          <nav className={styles.navigation} aria-label="Workspace pages">
            {workspaceItems.map((item) => {
              const isActive = (activeHref ?? roleHome[role ?? "CUSTOMER"]) === item.href;
              return (
                <Link
                  className={isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  key={item.href}
                >
                  {isActive ? <LayoutDashboard size={18} aria-hidden="true" /> : <span className={styles.navBullet} aria-hidden="true" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className={styles.sidebarLinks}>
            <Link className={styles.sidebarLink} href="/">
              <Home size={17} aria-hidden="true" /> Park home
            </Link>
            <Link
              className={activeHref === profileHref ? `${styles.sidebarLink} ${styles.sidebarLinkActive}` : styles.sidebarLink}
              href={profileHref}
              aria-current={activeHref === profileHref ? "page" : undefined}
            >
              <UserRound size={17} aria-hidden="true" /> My profile
            </Link>
          </div>
          {isDeveloperPreview ? (
            <div className={styles.sidebarIdentity}>
              <span className={styles.identityCopy}>
                <strong>Developer preview</strong>
                <span>No account signed in</span>
              </span>
            </div>
          ) : (
            <div className={styles.sidebarIdentity}>
              <span className={styles.identityAvatar} aria-hidden="true">{initials}</span>
              <span className={styles.identityCopy}>
                <strong>{displayName}</strong>
                <span>{session?.user.email}</span>
              </span>
            </div>
          )}
        </aside>

        <section className={styles.content} aria-labelledby="dashboard-title">
          <div className={styles.breadcrumb}><span>Workspace</span><span aria-hidden="true">/</span><strong>{superAdminLayout ? title : "Overview"}</strong></div>
          <header className={styles.intro}>
            <div>
              <p className={styles.eyebrow}>{eyebrow}</p>
              <h1 id="dashboard-title">{title}</h1>
              <p className={styles.description}>{description}</p>
            </div>
            <span className={styles.roleBadge}>{role?.replaceAll("_", " ")}</span>
          </header>

          {isDeveloperPreview && (
            <p className={styles.connectionNotice} role="status">
              Developer preview only. No login session or permissions are granted.
            </p>
          )}

          {showProfile && session && (
            <section className={styles.profileCard} aria-label="Authenticated profile">
              <div className={styles.profileIdentity}>
                <span className={styles.profileAvatar} aria-hidden="true">{initials}</span>
                <div>
                  <h2>{displayName}</h2>
                  <p>{session.user.email}</p>
                </div>
              </div>
              <dl className={styles.profileDetails}>
                <div><dt>Name</dt><dd>{session.user.name?.trim() || "Not added"}</dd></div>
                <div><dt>Email</dt><dd>{session.user.email}</dd></div>
                <div><dt>Role</dt><dd>{role?.replaceAll("_", " ")}</dd></div>
              </dl>
            </section>
          )}

          {!showProfile && !statusContent && (
            <div className={styles.connectionNotice} role="status">
              <span className={styles.noticeIcon}><CircleDashed size={18} aria-hidden="true" /></span>
              <div>
                <strong>Dashboard data is not connected yet</strong>
                <p>Workspace sections are ready. Live records and actions will appear when their backend services are connected.</p>
              </div>
            </div>
          )}

          {statusContent}

          {!showProfile && <section className={styles.section} aria-label={`${title} areas`}>
            <div className={styles.sectionHeading}>
              <div><h2>Workspace areas</h2><p>Tools available in this workspace</p></div>
            </div>
            <div className={styles.grid}>
              {sections.map((section) => (
                <article className={styles.card} key={section.title}>
                  <span className={styles.cardIcon} aria-hidden="true"><CircleDashed size={20} /></span>
                  <h3>{section.title}</h3>
                  <p>{section.description}</p>
                  <div className={styles.cardFooter}>
                    <span className={styles.statusDot} aria-hidden="true" />
                    <span>Data connection pending</span>
                  </div>
                </article>
              ))}
            </div>
          </section>}
        </section>
      </div>
    </main>
  );
}
