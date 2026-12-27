"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Leaf } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import styles from "./auth-form.module.css";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = isRegister
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setError(
          isRegister
            ? "We couldn't create your account with those details. Please review them and try again."
            : "We couldn't sign you in with those details. Please check your email and password.",
        );
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("The service is unavailable right now. Please try again in a moment.");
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>

            {error && <p className="auth-feedback" role="alert">{error}</p>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait…"
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          {!isRegister && process.env.NODE_ENV === "development" && (
            <section className={styles.preview} aria-labelledby="dashboard-preview-title">
              <p className={styles.previewLabel}>Developer tools</p>
              <h3 id="dashboard-preview-title">Preview a dashboard</h3>
              <p className={styles.previewNote}>Visual preview only. This does not sign you in or grant permissions.</p>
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
