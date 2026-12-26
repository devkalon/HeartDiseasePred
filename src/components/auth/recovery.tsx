"use client";
import { useState, useSyncExternalStore } from "react";
function subscribe(notify:()=>void) {
  window.addEventListener("hashchange",notify);
  return ()=>window.removeEventListener("hashchange",notify);
}
export function Recovery() {
  const token = useSyncExternalStore(subscribe,()=>location.hash.slice(1),()=>"");
  const [message,show]=useState("");
  return <form className="space-y-4" onSubmit={async event => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("value");
    const r = await fetch("/api/auth/recovery", { method: token ? "PATCH" : "POST", body: JSON.stringify(token ? { token, password: value } : { email: value }) });
    show(r.ok ? token ? "Password updated. Sign in again." : "If this account is eligible, check your email for a reset link." : r.status===503?"Email recovery unavailable. Contact support.":"Check your details or request a new link.");
    if (r.ok && token) { history.replaceState(null, "", location.pathname); window.dispatchEvent(new Event("hashchange")); }
  }}>
    <label>{token ? "New password (at least 8 characters)" : "Registered email"}
      <input className="mt-2 w-full rounded-xl border p-3" name="value" type={token ? "password" : "email"} required minLength={token ? 8 : undefined} />
    </label>
    <button className="mt-4 w-full rounded-xl bg-blue-600 p-3 text-white">{token ? "Update password" : "Send reset link"}</button>
    <p role="status">{message}</p>
  </form>;
}
