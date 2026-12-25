"use client";

import { useEffect, useState } from "react";

const CONSOLIDATED_DIGEST = "82f39a35d97d078e977cbbdbf64eaa6956fe96d54e130da40800cc51deb6d610";
const ROLES = [
  { id: 1, name: "Role 1 — 3D Model & Importer", mode: "SCOPED" },
  { id: 2, name: "Role 2 — Reconstruct & Labeling", mode: "SCOPED" },
  { id: 3, name: "Role 3 — 2D Structural Drawing", mode: "SCOPED" },
  { id: 4, name: "Role 4 — Engineering Modules", mode: "SCOPED" },
  { id: 5, name: "Role 5 — Operations & Marketing", mode: "SCOPED" },
  { id: 6, name: "Role 6 — Video Review", mode: "READ_ONLY" },
] as const;

export function RuntimeAuthorizationCard({ accessToken }: { accessToken: string }) {
  const [status, setStatus] = useState<string>("UNKNOWN");
  const [revokedRoles, setRevokedRoles] = useState<number[]>([]);
  const [busy, setBusy] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    let live = true;
    setStatus("UNKNOWN");
    fetch("/api/admin/access-manager/runtime-acceptance/authorize", { cache: "no-store" })
      .then(async res => { if (!res.ok) throw new Error("status unavailable"); return res.json(); })
      .then(data => {
        if (!live) return;
        setStatus(data.consolidated_policy_digest === CONSOLIDATED_DIGEST && data.status === "AUTHORIZED" ? "AUTHORIZED" : "NOT_AUTHORIZED");
        setRevokedRoles(Array.isArray(data.revoked_roles) ? data.revoked_roles : []);
      })
      .catch(() => { if (live) setMessage("Authorization status unavailable."); });
    return () => { live = false; };
  }, [accessToken]);

  async function sendAction(payload: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/access-manager/runtime-acceptance/authorize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data?.error || `Request failed (${res.status})`);
        return;
      }
      if (data.status) setStatus(data.status);
      if (Array.isArray(data.revoked_roles)) setRevokedRoles(data.revoked_roles);
      setMessage(payload.action === "authorize_all" ? "Owner authorization recorded; technical readiness is checked separately." : `Role ${payload.role} revoked.`);
    } catch {
      setMessage("Network error while updating authorization.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Agent Operational Authorization (v3)</h2>
          <p className="text-xs text-slate-600">
            Status: <span className="font-mono font-semibold">{status}</span>
          </p>
        </div>
        <button
          type="button"
          disabled={busy || status === "UNKNOWN"}
          onClick={() => sendAction({ action: "authorize_all", consolidated_policy_digest: CONSOLIDATED_DIGEST })}
          className="min-h-11 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          Authorize All 6 Roles
        </button>
      </div>

      {message && <p className="text-xs font-medium text-slate-700">{message}</p>}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ROLES.map((r) => {
          const isRevoked = revokedRoles.includes(r.id);
          return (
            <div key={r.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <div className="min-w-0 pr-2">
                <p className="truncate text-sm font-medium text-slate-900">{r.name}</p>
                <p className="text-xs text-slate-500">
                  {r.mode} · {isRevoked ? "REVOKED" : status}
                </p>
              </div>
              <button
                type="button"
                disabled={busy || isRevoked || status !== "AUTHORIZED"}
                onClick={() => sendAction({ action: "revoke", role: r.id })}
                className="min-h-10 shrink-0 rounded-md border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                {isRevoked ? "Revoked" : `Revoke R${r.id}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
