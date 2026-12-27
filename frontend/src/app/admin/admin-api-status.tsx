"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import styles from "./admin-api-status.module.css";

type ApiState = "checking" | "available" | "unreachable";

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

  useEffect(() => {
    let isActive = true;
    void checkApi().then((nextState) => {
      if (isActive) setApiState(nextState);
    });

    return () => { isActive = false; };
  }, []);

  const statusLabel = apiState === "checking"
    ? "Checking API"
    : apiState === "available"
      ? "API reachable"
      : "API unreachable";

  return (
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
  );
}
