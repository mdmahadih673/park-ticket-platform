"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Leaf } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { LoadingSkeleton } from "@/components/ui/state-feedback";
import styles from "./profile.module.css";

function initialsFor(name: string | null | undefined, email: string) {
  const source = name?.trim() || email;
  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, router, session]);

  if (isPending || !session) {
    return <main className={styles.page}><LoadingSkeleton label="Loading your profile" /></main>;
  }

  const { name, email } = session.user;
  const displayName = name?.trim() || email;

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="profile-title">
        <Link className={styles.back} href="/"><ArrowLeft size={17} aria-hidden="true" /> Back to Parkside</Link>
        <div className={styles.brand} aria-label="Parkside">
          <span className="brand-mark" aria-hidden="true"><Leaf size={20} strokeWidth={2.1} /></span>
          <span className="brand-name">Parkside<span>.</span></span>
        </div>
        <p className="auth-eyebrow">Your account</p>
        <h1 className={styles.title} id="profile-title">Your profile</h1>
        <div className={styles.identity}>
          <span className={styles.avatar} aria-label={`Avatar for ${displayName}`}>{initialsFor(name, email)}</span>
          <div>
            <h2>{displayName}</h2>
            <p>{email}</p>
          </div>
        </div>
        <dl className={styles.details}>
          <div><dt>Name</dt><dd>{name?.trim() || "Not added"}</dd></div>
          <div><dt>Email</dt><dd>{email}</dd></div>
        </dl>
        <p className={styles.note}>Profile details are shown from your account.</p>
      </section>
    </main>
  );
}
