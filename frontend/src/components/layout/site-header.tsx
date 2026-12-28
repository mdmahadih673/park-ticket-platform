"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Leaf, Menu } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import styles from "./site-header.module.css";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Attractions", href: "#attractions" },
  { label: "Tickets", href: "/book" },
  { label: "Contact", href: "#contact" },
];

function initialsFor(name: string | null | undefined, email: string) {
  const source = name?.trim() || email;
  const initials = source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return initials || "U";
}

function dashboardPathFor(role: string | null | undefined) {
  switch (role) {
    case "CUSTOMER": return "/my-bookings";
    case "PARK_STAFF": return "/staff/gate";
    case "SHOP_OWNER":
    case "ENTERTAINMENT_OPERATOR": return "/operator";
    case "PRIMARY_PARK_MANAGER": return "/manager";
    case "SUPER_ADMIN": return "/admin";
    default: return null;
  }
}

function AccountActions({
  mobile = false,
  dashboard = false,
  profileHref = "/profile",
}: { mobile?: boolean; dashboard?: boolean; profileHref?: string }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  async function signOut() {
    await authClient.signOut();
    router.refresh();
    router.push("/");
  }

  if (isPending) {
    return <span className={styles.accountLoading} aria-label="Checking account status" />;
  }

  if (!session) {
    return mobile ? (
      <>
        <Link href="/login">Log in</Link>
        <Link className="mobile-signup" href="/register">Sign up</Link>
      </>
    ) : (
      <div className={styles.accountActions}>
        <Link className={styles.loginLink} href="/login">Log in</Link>
        <Link className={styles.signupButton} href="/register">Sign up</Link>
      </div>
    );
  }

  const { name, email } = session.user;
  const initials = initialsFor(name, email);
  const displayName = name?.trim() || email;
  const dashboardHref = dashboardPathFor(session.user.role);

  return (
    <div className={`${styles.accountActions} ${styles.accountActionsSignedIn} ${mobile ? styles.accountActionsMobile : ""} ${dashboard ? styles.dashboardActions : ""}`}>
      <details className={styles.accountMenu}>
        <summary className={styles.accountMenuTrigger} aria-label={`Open account menu for ${displayName}`}>
          <span className={styles.accountAvatar} aria-hidden="true">{initials}</span>
          <span className={styles.accountProfileName}>{displayName}</span>
          <ChevronDown className={styles.accountMenuChevron} size={16} aria-hidden="true" />
        </summary>
        <div className={styles.accountDropdown}>
          <div className={styles.accountDropdownIdentity}>
            <strong>{displayName}</strong>
            <span>{email}</span>
          </div>
          <Link href={profileHref}>View profile</Link>
          {dashboardHref ? <Link href={dashboardHref}>Dashboard</Link> : null}
          <button onClick={signOut} type="button">Sign out</button>
        </div>
      </details>
    </div>
  );
}

export function SiteHeader({
  variant = "home",
  title,
  profileHref,
}: { variant?: "home" | "dashboard"; title?: string; profileHref?: string }) {
  if (variant === "dashboard") {
    return (
      <header className={title ? `${styles.dashboardHeader} ${styles.dashboardHeaderTitled}` : styles.dashboardHeader}>
        <Link className={styles.dashboardBrand} href="/" aria-label="Parkside home">
          <span className={styles.dashboardBrandMark} aria-hidden="true"><Leaf size={19} strokeWidth={2.1} /></span>
          <span>Parkside<span className={styles.brandDot}>.</span></span>
        </Link>
        {title && <span className={styles.dashboardPageTitle}>{title}</span>}
        <AccountActions dashboard {...(profileHref ? { profileHref } : {})} />
      </header>
    );
  }

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand" href="/" aria-label="Parkside home">
          <span className="brand-mark" aria-hidden="true"><Leaf size={20} strokeWidth={2.1} /></span>
          <span className="brand-name">Parkside<span>.</span></span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item, index) => (
            <Link key={item.label} className={index === 0 ? "nav-link active" : "nav-link"} href={item.href} aria-current={index === 0 ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <AccountActions />

        <details className="mobile-menu">
          <summary aria-label="Open navigation menu"><Menu size={22} /><span className="sr-only">Menu</span></summary>
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navigation.map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}
            <AccountActions mobile />
          </nav>
        </details>
      </div>
    </header>
  );
}
