"use client";
import { useState, useSyncExternalStore } from "react";
function subscribe(notify:()=>void) {
  window.addEventListener("hashchange",notify);
  return ()=>window.removeEventListener("hashchange",notify);
}
export function Recovery() {
  const token = useSyncExternalStore(subscribe,()=>location.hash.slice(1),()=>"");
  const [pending, setPending] = useState(false);
  const [message,show]=useState("");
  return <form className="space-y-4" onSubmit={async event => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("value");
    if (pending) return;
    show("");
    setPending(true);
    const r = await fetch("/api/auth/recovery", { method: token ? "PATCH" : "POST", body: JSON.stringify(token ? { token, password: value } : { email: value }) }).catch(() => null);
    setPending(false);
    if (!r) return show("Check your connection and try again.");
    show(r.ok ? token ? "Password updated. Sign in again." : "If there is an account for this email, look for a reset link in your inbox." : r.status===503?"We can’t send a reset email right now. Please contact us.":"Check your details or request a new link.");
    if (r.ok && token) { history.replaceState(null, "", location.pathname); window.dispatchEvent(new Event("hashchange")); }
  }}>
    <label>{token ? "New password (at least 8 characters)" : "Email address"}
      <input key={token ? "reset" : "request"} autoComplete={token ? "new-password" : "email"} className="mt-2 w-full rounded-xl border p-3" name="value" type={token ? "password" : "email"} required minLength={token ? 8 : undefined} />
    </label>
    <button disabled={pending} className="mt-4 w-full rounded-xl bg-primary p-3 text-primary-foreground disabled:opacity-60">{pending ? "Please wait..." : token ? "Update password" : "Send reset link"}</button>
    <p role="status">{message}</p>
  </form>;
}
