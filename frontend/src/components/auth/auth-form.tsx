"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Leaf } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import styles from "./auth-form.module.css";

type AuthFormProps = {
  mode: "login" | "register";
  demoAccounts?: DemoAccount[];
};

export type DemoAccount = {
  role: string;
  label: string;
  email: string;
  password: string;
};

const dashboardByRole: Record<string, string> = {
  CUSTOMER: "/my-bookings",
  PARK_STAFF: "/staff/gate",
  SHOP_OWNER: "/operator",
  ENTERTAINMENT_OPERATOR: "/operator",
  PRIMARY_PARK_MANAGER: "/manager",
  SUPER_ADMIN: "/admin",
};

export function AuthForm({ mode, demoAccounts = [] }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isRegister && !name.trim()) {
      setError("Enter your full name.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = isRegister
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setError(
          isRegister
            ? "We couldn't create your account with those details. Please review them and try again."
            : "We couldn't sign you in with those details. Please check your email and password.",
        );
        return;
      }

      const role = result.data?.user.role;
      router.replace(dashboardByRole[role ?? ""] ?? "/");
      router.refresh();
    } catch {
      setError("The service is unavailable right now. Please try again in a moment.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/auth/complete",
      });
      if (result.error) {
        setError("Google sign-in is unavailable right now. Please use email and password.");
      }
    } catch {
      setError("Google sign-in is unavailable right now. Please use email and password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <aside className="auth-visual" aria-label="Parkside in Dhaka">
        <div className="auth-visual-copy">
          <h1>A little more room to breathe.</h1>
          <p>Make time for the trees, the water, and a day at your own pace.</p>
        </div>
      </aside>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-panel-inner">
          <Link className="auth-home-link" href="/" aria-label="Parkside home">
            <span className="brand-mark" aria-hidden="true"><Leaf size={20} strokeWidth={2.1} /></span>
            Parkside<span style={{ color: "var(--primary)" }}>.</span>
          </Link>

          <p className="auth-eyebrow">Parkside account</p>
          <h2 className="auth-title" id="auth-title">
            {isRegister ? "Create your account" : "Welcome back"}
          </h2>
          <p className="auth-intro">
            {isRegister
              ? "Sign up to continue to the park."
              : "Sign in to continue to your account."}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <label className="auth-field">
                Name
                <input
                  className="auth-input"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
            )}

            <label className="auth-field">
              Email
              <input
                className="auth-input"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className="auth-field">
              Password
              <input
                className="auth-input"
                type="password"
                name="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? 8 : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>

            {isRegister && (
              <label className="auth-field">
                Confirm password
                <input
                  className="auth-input"
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
              </label>
            )}

            {error && <p className="auth-feedback" role="alert">{error}</p>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait…"
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <div className="auth-divider" aria-hidden="true"><span>or</span></div>
          <button
            className="auth-google"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSubmitting}
          >
            Continue with Google
          </button>

          {!isRegister && process.env.NODE_ENV === "development" && (
            <>
            <section className={styles.preview} aria-labelledby="demo-accounts-title">
              <p className={styles.previewLabel}>Developer tools</p>
              <h3 id="demo-accounts-title">Demo Accounts</h3>
              <p className={styles.previewNote}>Choose a role to fill its demo email and password. Then click Sign in.</p>
              <div className={styles.previewLinks}>
                {demoAccounts.map((account) => (
                  <button
                    className={styles.previewLink}
                    key={account.role}
                    onClick={() => {
                      setEmail(account.email);
                      setPassword(account.password);
                      setError(null);
                      setSelectedDemo(account.label);
                    }}
                    type="button"
                  >
                    {account.label}
                  </button>
                ))}
                <button className={styles.previewLink} disabled type="button" title="Additional Manager is not a separate role in the current role catalog.">
                  Additional Manager
                </button>
              </div>
              {demoAccounts.length === 0 && <p className={styles.previewNote} role="status">No demo credentials are configured in this development environment.</p>}
              {selectedDemo && <p className={styles.selectedDemo} role="status">{selectedDemo} credentials filled. Click Sign in to authenticate.</p>}
              <p className={styles.previewNote}>Additional Manager is not a separate role yet; no demo login is available for it.</p>
            </section>

            <section className={styles.preview} aria-labelledby="dashboard-preview-title">
              <p className={styles.previewLabel}>Visual only</p>
              <h3 id="dashboard-preview-title">Dashboard previews</h3>
              <p className={styles.previewNote}>Open a dashboard layout without signing in or granting permissions.</p>
              <div className={styles.previewLinks}>
                {[
                  ["Customer", "CUSTOMER"],
                  ["Park Staff", "PARK_STAFF"],
                  ["Shop Owner", "SHOP_OWNER"],
                  ["Entertainment Operator", "ENTERTAINMENT_OPERATOR"],
                  ["Park Manager", "PRIMARY_PARK_MANAGER"],
                  ["Super Admin", "SUPER_ADMIN"],
                ].map(([label, role]) => (
                  <Link className={styles.previewLink} href={`/dev/preview/${role}`} key={role}>
                    {label}
                  </Link>
                ))}
              </div>
            </section>
            </>
          )}

          <p className="auth-switch">
            {isRegister ? "Already have an account? " : "New to Parkside? "}
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
