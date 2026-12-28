"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import styles from "./admin-api-status.module.css";

type ApiState = "checking" | "available" | "unreachable";
type UserCountState = "loading" | "loaded" | "empty" | "error";

type UserCountResponse = { total_users: number };

function isUserCountResponse(value: unknown): value is UserCountResponse {
  return typeof value === "object" && value !== null && "total_users" in value
    && typeof value.total_users === "number" && Number.isSafeInteger(value.total_users) && value.total_users >= 0;
}

async function fetchUserCount(): Promise<number> {
  const response = await fetch("/api/backend/api/v1/admin/overview/user-count", { cache: "no-store" });
  const result: unknown = await response.json();
  if (!response.ok || !isUserCountResponse(result)) throw new Error("Unable to read user count.");
  return result.total_users;
}

async function checkApi(): Promise<ApiState> {
  try {
    const response = await fetch("/api/backend/api/v1/health", { cache: "no-store" });
    const result: unknown = await response.json();

    if (!response.ok || typeof result !== "object" || result === null || !("status" in result) || result.status !== "ok") {
      return "unreachable";
    }

    return "available";
  } catch {
    return "unreachable";
  }
}

export function AdminApiStatus() {
  const [apiState, setApiState] = useState<ApiState>("checking");
  const [userCountState, setUserCountState] = useState<UserCountState>("loading");
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;
    void checkApi().then((nextState) => {
      if (isActive) setApiState(nextState);
    });
    void fetchUserCount().then((count) => {
      if (!isActive) return;
      setUserCount(count);
      setUserCountState(count === 0 ? "empty" : "loaded");
    }).catch(() => {
      if (!isActive) return;
      setUserCount(null);
      setUserCountState("error");
    });

    return () => { isActive = false; };
  }, []);

  const statusLabel = apiState === "checking"
    ? "Checking API"
    : apiState === "available"
      ? "API reachable"
      : "API unreachable";

  return (
    <>
    <section className={styles.card} aria-labelledby="admin-user-count-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Platform users</p>
        <h2 id="admin-user-count-title">Registered accounts</h2>
        <p className={styles.description} role="status" aria-live="polite">
          {userCountState === "loading" ? "Loading registered account count…"
            : userCountState === "error" ? "Could not load the registered account count. Try again."
              : userCountState === "empty" ? "No registered accounts yet."
                : "Total accounts in the platform user directory."}
        </p>
      </div>
      <div className={styles.actions}>
        <strong className={styles.metric} aria-label={userCountState === "loaded" || userCountState === "empty" ? `${userCount} registered users` : userCountState}>
          {userCountState === "loading" ? "—" : userCountState === "error" ? "Unavailable" : userCount?.toLocaleString()}
        </strong>
        <button className={styles.refresh} type="button" onClick={() => {
          setUserCountState("loading");
          void fetchUserCount().then((count) => {
            setUserCount(count);
            setUserCountState(count === 0 ? "empty" : "loaded");
          }).catch(() => {
            setUserCount(null);
            setUserCountState("error");
          });
        }} disabled={userCountState === "loading"}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh users
        </button>
      </div>
    </section>
    <section className={styles.card} aria-labelledby="admin-api-status-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>System status</p>
        <h2 id="admin-api-status-title">Backend API</h2>
        <p className={styles.description}>
          This check reports whether the API health endpoint responds. It does not check database or background services.
        </p>
      </div>
      <div className={styles.actions}>
        <span className={`${styles.badge} ${styles[apiState]}`} role="status" aria-live="polite">
          <span className={styles.dot} aria-hidden="true" />
          {statusLabel}
        </span>
        <button className={styles.refresh} type="button" onClick={() => {
          setApiState("checking");
          void checkApi().then(setApiState);
        }} disabled={apiState === "checking"}>
          <RefreshCw size={16} aria-hidden="true" />
          Check again
        </button>
      </div>
    </section>
    </>
  );
}
