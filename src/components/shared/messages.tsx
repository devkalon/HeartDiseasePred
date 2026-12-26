"use client";
import { useState, useEffect, useRef } from "react";
import { useLive } from "./live";

type Peer = { id: string, name: string, unread: number };
type Message = { id: string, content: string, senderId: string, createdAt: string, readAt: string | null };
export function Messages() {
  const { indicator, revision } = useLive();
  const [peers, setPeers] = useState<Peer[]>([]);
  const [peerId, select] = useState("");
  const [messages, set] = useState<Message[]>([]);
  const [before, paginate] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const log=useRef<HTMLDivElement>(null);
  const [draft, edit] = useState("");
  const [error, warn] = useState("");
  const [busy, sending] = useState(false);
  const [version, reload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function refresh() {
      const params=new URLSearchParams();
      if(peerId)params.set("peerId",peerId);
      if(before.length)params.set("before",before[before.length-1]);
      const res=await fetch("/api/messages?"+params,{signal});
      if (!res.ok) throw Error();
      const data = await res.json();
      if (signal.aborted) return;
      setMore(Boolean(data.more));
      setPeers(data.peers);
      set(data.messages);
      if (!peerId && data.peers.length === 1) select(data.peers[0].id);
    }
    const focus = () => reload(n => n + 1);
    document.addEventListener("visibilitychange", focus);
    refresh().catch(() => { if (!signal.aborted) { set([]); paginate([]); select(""); warn("Conversation unavailable.") } });
    return () => { controller.abort(); document.removeEventListener("visibilitychange", focus) };
  }, [peerId, revision, version, before]);

  useEffect(()=>{
    const root=log.current;
    if(!root || document.hidden || !messages.length)return;
    const seen=new Set<string>();
    let timer:ReturnType<typeof setTimeout>;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const id=entry.target.getAttribute("data-unread");
        if(entry.isIntersecting && id)seen.add(id);
      }
      if(!seen.size)return;
      clearTimeout(timer);
      timer=setTimeout(async()=>{
        if(document.hidden)return;
        const messageIds=Array.from(seen);
        seen.clear();
        try {
          const r=await fetch("/api/messages/read",{method:"PATCH",body:JSON.stringify({peerId,messageIds})});
          if(r.ok)reload(n=>n+1);
        }catch{warn("Read status could not be saved.")}
      },150);
    },{root});
    root.querySelectorAll("[data-unread]").forEach(node=>observer.observe(node));
    return ()=>{observer.disconnect();clearTimeout(timer)};
  },[messages,peerId]);
  return <section className="space-y-4">
    <h1 className="text-2xl font-bold">Messages</h1>{indicator}
    <p className="text-sm text-muted-foreground">For routine communication only. For emergencies, contact local emergency services.</p>
    <div className="grid gap-4 md:grid-cols-[15rem_1fr]">
      <aside className="rounded-xl border bg-card p-3">{!peers.length && "No active care assignment."}
        {peers.map(p => <button key={p.id} disabled={busy} className={"block w-full rounded-lg p-3 text-left " + (p.id === peerId ? "bg-primary/10" : "")} onClick={() => { select(p.id); paginate([]); set([]);setMore(false); edit(""); warn("") }}>{p.name}
          {!!p.unread && <span className="float-right rounded-full bg-primary px-2 text-primary-foreground">{p.unread}</span>}</button>)}</aside>
      {peerId && <div className="rounded-xl border bg-card p-4">
        <div className="flex justify-between text-sm">
          {more&&messages.length>0&&<button onClick={()=>{paginate(p=>[...p,messages[0].id]);set([]);setMore(false)}}>Older messages</button>}
          {!!before.length&&<button onClick={()=>{paginate(p=>p.slice(0,-1));set([]);setMore(false)}}>Newer messages</button>}
        </div>
        <div ref={log} role="log" className="flex h-[50vh] flex-col-reverse gap-3 overflow-y-auto">
          {[...messages].reverse().map(m => <div key={m.id} data-unread={m.senderId===peerId&&!m.readAt?m.id:undefined} className={"max-w-[85%] whitespace-pre-wrap break-words rounded-xl p-3 " + (m.senderId === peerId ? "self-start bg-muted" : "self-end bg-primary text-primary-foreground")}>
            {m.content}<small className="block opacity-80">{new Date(m.createdAt).toLocaleString()} {m.senderId !== peerId && m.readAt && "Read"}</small></div>)}
        </div>
        <form className="mt-4 flex gap-2" onSubmit={async e => {
          e.preventDefault(); sending(true); warn("");
          try {
            const r = await fetch("/api/messages", { method: "POST", body: JSON.stringify({ peerId, content: draft }) });
            if (!r.ok) throw Error();
            edit(""); paginate([]); reload(n => n + 1);
          } catch { warn("Message could not be sent.") } finally { sending(false) }
        }}>
          <input aria-label="Message" className="min-w-0 flex-1 rounded-lg border p-3" disabled={busy} value={draft} maxLength={2000} onChange={e => edit(e.target.value)} placeholder="Write a message" />
          <button disabled={!draft.trim() || busy} className="rounded-lg bg-primary px-5 text-primary-foreground">Send</button>
        </form>
      </div>}
    </div>{error && <p role="alert">{error}</p>}
  </section>;
}
