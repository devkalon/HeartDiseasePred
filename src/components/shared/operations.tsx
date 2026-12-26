"use client";
import { useState, useEffect } from "react";
import { useLive } from "./live";

type Account = { id: string, name: string, email: string, isActive: boolean, administration?: { name: string } };
type Data = {
  users?: Account[], more?: boolean,
  logs?: { id: string, action: string, createdAt: string, userId: string, entity: string }[],
  appointments?: { id: string, date: string, time: string, status: string, doctor: { name: string, doctorProfile?: { department: string } } }[],
  items?: { item: string, label: string, completed: boolean, priority: boolean }[]
};
const pages = {
  doctor: ["Doctors", "/api/admin/users?role=doctor"],
  management: ["Management", "/api/admin/users?role=management"],
  appointments: ["Appointment schedule", "/api/management/appointments"],
  care: ["My care plan", "/api/patient/recommendations"],
  logs: ["Audit logs", "/api/admin/logs"]
};
export function Operations({ view }: { view: keyof typeof pages }) {
  const [page, go] = useState(1);
  const [filter, search] = useState("");
  const [version, reload] = useState(0);
  const { revision, indicator } = useLive();
  const [data, set] = useState<Data>({});
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [heading, path] = pages[view];
  const url = view === "logs" ? path + "?page=" + page + "&filter=" + encodeURIComponent(filter) : path;
  useEffect(() => {
    const c = new AbortController();
    fetch(url, { signal: c.signal }).then(async r => {
      if (!r.ok) throw Error();
      const body = await r.json();
      if (!c.signal.aborted) set(body);
    }).catch(() => { if (!c.signal.aborted) { set({}); warn("Unable to load records.") } });
    return () => c.abort();
  }, [url, revision, version]);
  async function update(endpoint: string, body: object) {
    wait(true); warn("");
    try {
      const r = await fetch(endpoint, { method: "PATCH", body: JSON.stringify(body) });
      if (!r.ok) throw Error();
    } catch { warn("Unable to save. Check the latest records.") }
    finally { reload(n => n + 1); wait(false) }
  }
  const row = "flex flex-wrap items-center justify-between gap-4 border-b p-4 text-sm";
  const button = "rounded-lg border px-4 py-2 font-medium hover:bg-muted disabled:opacity-50";
  return <section className="space-y-5">
    <h1 className="text-2xl font-bold">{heading}</h1>{indicator}
    {error && <p role="alert">{error}</p>}
    {view === "logs" && <input className="rounded-lg border p-3" placeholder="Filter by action" value={filter} maxLength={100} onChange={e => { search(e.target.value); go(1) }} />}
    <div className="rounded-xl border bg-card shadow-sm">
      {data.logs?.map(l => <div key={l.id} className={row}><strong>{l.action}</strong><span>{l.entity}</span><span>{l.userId || "Anonymous"}</span><time>{new Date(l.createdAt).toLocaleString()}</time></div>)}
      {data.users?.map(u => <div key={u.id} className={row}><div><strong>{u.name}</strong><p>{u.email}</p></div>
        <span>{u.administration?.name}</span><span>{u.isActive ? "Active" : "Inactive"}</span>
        <button className={button} disabled={busy} onClick={() => update("/api/admin/users/" + u.id, { isActive: !u.isActive })}>{u.isActive ? "Deactivate" : "Activate"}</button></div>)}
      {data.appointments?.map(a => <div key={a.id} className={row}><time>{a.date.slice(0, 10)} {a.time}</time><strong>{a.doctor.name}</strong><span>{a.doctor.doctorProfile?.department}</span><span>{a.status}</span></div>)}
      {data.items?.map(i => <label key={i.item} className={row}><span><input type="checkbox" className="mr-3" disabled={busy} checked={i.completed} onChange={e => update(path, { item: i.item, completed: e.target.checked })} />{i.label}</span>{i.priority && <strong className="text-amber-700">Priority</strong>}</label>)}
      {(data.items || data.appointments || data.users || data.logs)?.length === 0 && <p className="p-5">No matching records.</p>}
    </div>
    {view === "logs" && <div className="flex items-center gap-4"><button className={button} disabled={page === 1} onClick={() => go(page - 1)}>Previous</button>Page {page}<button className={button} disabled={!data.more} onClick={() => go(page + 1)}>Next</button></div>}
    {view === "care" && <p>These reminders are for information only. Follow your clinician&apos;s care plan and seek professional advice before changing treatment.</p>}
  </section>;
}
