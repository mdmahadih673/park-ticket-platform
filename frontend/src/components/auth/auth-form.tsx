"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, KeyRound, Leaf, LockKeyhole, Mail, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import styles from "./auth-form.module.css";

type AuthFormProps = {
  mode: "login" | "register";
  demoAccounts?: DemoAccount[];
};

type AuthField = "name" | "email" | "password" | "confirmPassword";
type AuthError = { field?: AuthField; message: string };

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
  const [error, setError] = useState<AuthError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const isRegister = mode === "register";
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isRegister && !name.trim()) {
      setError({ field: "name", message: "Enter your full name." });
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError({ field: "confirmPassword", message: "Passwords do not match." });
      return;
    }

    setIsSubmitting(true);

    try {
      const result = isRegister
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setError({
          field: isRegister ? "email" : "password",
          message: isRegister
            ? "We couldn't create your account with those details. Please review them and try again."
            : "We couldn't sign you in with those details. Please check your email and password.",
        });
        return;
      }

      const role = result.data?.user.role;
      router.replace(dashboardByRole[role ?? ""] ?? "/");
      router.refresh();
    } catch {
      setError({ message: "The service is unavailable right now. Please try again in a moment." });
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
        setError({ message: "Google sign-in is unavailable right now. Please use email and password." });
      }
    } catch {
      setError({ message: "Google sign-in is unavailable right now. Please use email and password." });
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
            <span className="auth-brand-name">Parkside<span>.</span></span>
          </Link>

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
                <span>Full name</span>
                <span className="auth-input-wrap">
                  <UserRound className="auth-input-icon" size={18} aria-hidden="true" />
                  <input
                    className="auth-input"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError(null);
                    }}
                    aria-invalid={error?.field === "name"}
                    aria-describedby={error?.field === "name" ? "name-error" : undefined}
                    required
                  />
                </span>
                {error?.field === "name" && <span className="auth-field-error" id="name-error" role="alert">{error.message}</span>}
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>
              <span className="auth-input-wrap">
                <Mail className="auth-input-icon" size={18} aria-hidden="true" />
                <input
                  className="auth-input"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(null);
                  }}
                  aria-invalid={error?.field === "email"}
                  aria-describedby={error?.field === "email" ? "email-error" : undefined}
                  required
                />
              </span>
              {error?.field === "email" && <span className="auth-field-error" id="email-error" role="alert">{error.message}</span>}
            </label>

            <label className="auth-field">
              Password
              <span className="auth-input-wrap">
                <LockKeyhole className="auth-input-icon" size={18} aria-hidden="true" />
                <input
                  className="auth-input"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : undefined}
                  placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError(null);
                  }}
                  aria-invalid={error?.field === "password"}
                  aria-describedby={error?.field === "password" ? "password-error" : isRegister ? "password-hint" : undefined}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </span>
              {isRegister && <span className="auth-field-hint" id="password-hint">Use at least 8 characters.</span>}
              {error?.field === "password" && <span className="auth-field-error" id="password-error" role="alert">{error.message}</span>}
            </label>

            {isRegister && (
              <label className="auth-field">
                Confirm password
                <span className="auth-input-wrap">
                  <KeyRound className="auth-input-icon" size={18} aria-hidden="true" />
                  <input
                    className="auth-input"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setError(null);
                    }}
                    aria-invalid={passwordsMismatch || error?.field === "confirmPassword"}
                    aria-describedby={passwordsMismatch || error?.field === "confirmPassword" ? "confirm-password-error" : undefined}
                    required
                  />
                  <button
                    className="auth-password-toggle"
                    type="button"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                  </button>
                </span>
                {passwordsMismatch && <span className="auth-field-error" id="confirm-password-error" role="status">Passwords do not match.</span>}
                {passwordsMatch && <span className="auth-password-match" role="status"><Check size={15} aria-hidden="true" /> Passwords match</span>}
                {error?.field === "confirmPassword" && !passwordsMismatch && <span className="auth-field-error" id="confirm-password-error" role="alert">{error.message}</span>}
              </label>
            )}

            {error && !error.field && <p className="auth-feedback" role="alert">{error.message}</p>}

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
            <svg className="auth-google-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
              <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
              <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18l6.8-5.3Z" />
              <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.3C14.2 15.6 18.7 12 24 12Z" />
            </svg>
            Continue with Google
          </button>

          {!isRegister && process.env.NODE_ENV === "development" && demoAccounts.length > 0 && (
            <details className={styles.demoSection}>
              <summary>Demo accounts (dev only)</summary>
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
              </div>
              {selectedDemo && <p className={styles.selectedDemo} role="status">{selectedDemo} credentials filled. Click Sign in to authenticate.</p>}
            </details>
          )}

          <p className="auth-switch">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
