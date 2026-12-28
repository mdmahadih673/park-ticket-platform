"use client";

import { useEffect, useState } from "react";

type ParkRecord = {
  id: string;
  name: string;
  description: string | null;
  operating_hours: unknown;
  ticket_price_bdt: number;
  manager_user_id: string;
  provisioned_by_admin_id: string;
  created_at: string;
  updated_at: string;
  manager: { id?: string; name?: string; email?: string; is_active?: boolean } | null;
};

type State = { kind: "loading" } | { kind: "error" } | { kind: "loaded"; parks: ParkRecord[] };

export function AdminParkRecords({ managersOnly = false }: { managersOnly?: boolean }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    void fetch("/api/backend/api/v1/admin/park-records", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Park records unavailable.");
        const body: unknown = await response.json();
        if (typeof body !== "object" || body === null || !("parks" in body) || !Array.isArray(body.parks)) throw new Error("Invalid park response.");
        return body.parks as ParkRecord[];
      })
      .then((parks) => { if (active) setState({ kind: "loaded", parks }); })
      .catch(() => { if (active) setState({ kind: "error" }); });
    return () => { active = false; };
  }, []);

  if (state.kind === "loading") return <p role="status">Loading park records…</p>;
  if (state.kind === "error") return <p role="alert">Could not load park records. Try again later.</p>;
  if (state.parks.length === 0) return <p role="status">No Park record exists in the database.</p>;

  return (
    <section aria-label={managersOnly ? "Park manager assignments" : "Park records"}>
      {state.parks.length !== 1 && <p role="alert">Single-park requirement warning: the database currently contains {state.parks.length} Park records. No records were changed.</p>}
      <div style={{ display: "grid", gap: 12 }}>
        {state.parks.map((park) => (
          <article key={park.id} style={{ border: "1px solid #dce4ec", borderRadius: 12, background: "#fff", padding: 18 }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>{park.name}</h2>
            <dl style={{ display: "grid", gridTemplateColumns: "minmax(120px, 0.4fr) 1fr", gap: "8px 14px", margin: 0, fontSize: 13 }}>
              <dt>Record ID</dt><dd style={{ margin: 0, overflowWrap: "anywhere" }}>{park.id}</dd>
              {!managersOnly && <><dt>Description</dt><dd style={{ margin: 0 }}>{park.description ?? "Not set"}</dd><dt>Operating hours</dt><dd style={{ margin: 0 }}>{typeof park.operating_hours === "string" ? park.operating_hours : park.operating_hours ? JSON.stringify(park.operating_hours) : "Not set"}</dd><dt>General ticket price</dt><dd style={{ margin: 0 }}>৳{park.ticket_price_bdt}</dd><dt>Created</dt><dd style={{ margin: 0 }}>{new Date(park.created_at).toLocaleString()}</dd></>}
              <dt>Manager reference</dt><dd style={{ margin: 0, overflowWrap: "anywhere" }}>{park.manager_user_id}</dd>
              <dt>Manager record</dt><dd style={{ margin: 0 }}>{park.manager ? `${park.manager.name ?? park.manager.email ?? park.manager.id} (${park.manager.is_active === false ? "inactive" : "active"})` : "No matching Primary Park Manager user record found"}</dd>
              {!managersOnly && <><dt>Provisioned by reference</dt><dd style={{ margin: 0, overflowWrap: "anywhere" }}>{park.provisioned_by_admin_id}</dd></>}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
