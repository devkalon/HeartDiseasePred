"use client";
import { useState, useEffect } from "react";

export function LiveMonitor({ samples }: { samples: Record<string, { beat_waveform: number[] }> }) {
  const [running, start] = useState(false);
  const [device, feed] = useState<number[][]>([]);
  const [error, warn] = useState("");
  const [beats, set] = useState({ normal: 0, ectopic: 0, unknown: 0, streak: 0, label: "", trace: [] as number[] });
  useEffect(() => {
    if (!running) return;
    let socket: WebSocket | undefined, timer: ReturnType<typeof setTimeout>, closed = false;
    const source = device.length ? device : Object.values(samples).map(s => s.beat_waveform);
    let index = 0, retries = 0;
    function fail() { if (!closed) { warn("Stream stopped. Check sign-in and the ECG service."); start(false) } }
    function retry() {
      if(closed)return;
      clearTimeout(timer);
      if(retries>=4)return fail();
      warn("Connection interrupted. Reconnecting...");
      timer=setTimeout(()=>connect().catch(retry),1000*2**retries++);
    }
    async function connect() {
      const r = await fetch("/api/predictions/ecg/ticket", { method: "POST" });
      if (r.status===401 || r.status===403 || r.status===429)return fail();
      if (!r.ok) throw Error();
      const { ticket } = await r.json();
      if (closed) return;
      const url = process.env.NEXT_PUBLIC_ECG_WS_URL || ((location.protocol === "https:" ? "wss://" : "ws://") + location.hostname + ":8000/ws/ecg");
      const ws = socket = new WebSocket(url);
      const send = () => {
        if (closed || ws.readyState !== 1) return;
        if (device.length && index >= device.length) { start(false); return }
        ws.send(JSON.stringify({ beat_waveform: source[index % source.length] }));
      };
      ws.onopen = () => ws.send(JSON.stringify({ ticket }));
      ws.onclose = e=>e.code===1008 ? fail() : retry();
      ws.onmessage = event => {
        if (closed) return;
        const data = JSON.parse(event.data);
        if (data.ready) { send(); return }
        if (data.renew) { ws.onclose = null; ws.close(); connect().catch(retry); return }
        index++; retries=0; warn("");
        const k = data.beat_class, abnormal = ["V", "S", "F"].includes(k);
        set(b => ({
          normal: b.normal + Number(k === "N"), ectopic: b.ectopic + Number(abnormal), unknown: b.unknown + Number(k === "Q"),
          streak: abnormal ? b.streak + 1 : 0, label: k + " " + data.confidence + "%", trace: [...b.trace, ...data.beat_points].slice(-640)
        }));
        timer = setTimeout(send, 800);
      };
    }
    connect().catch(retry);
    return () => { closed = true; clearTimeout(timer); socket?.close() };
  }, [running, device, samples]);
  return <section className="space-y-3 rounded-xl border p-4">
    <h3 className="font-semibold">Live Stream Simulation / Device Feed</h3>
    <p className="text-xs">Research preview only. Simulate sample beats or replay a device JSON array of 128-sample windows. No monitoring or emergency response is provided.</p>
    <input type="file" accept=".json" disabled={running} onChange={async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        if (file.size > 5000000) throw Error();
        const a = JSON.parse(await file.text());
        if (!Array.isArray(a) || !a.length || !a.every(w => Array.isArray(w) && w.length === 128 && w.every(Number.isFinite))) throw Error();
        feed(a); warn("");
      } catch { feed([]); warn("Invalid device windows.") }
    }} />
    <button className="rounded-lg bg-primary px-4 py-2 text-primary-foreground" disabled={!running && !device.length && !Object.keys(samples).length} onClick={() => {
      if (!running) { set({ normal: 0, ectopic: 0, unknown: 0, streak: 0, label: "", trace: [] }); warn("") }
      start(!running);
    }}>{running ? "Stop" : device.length ? "Replay device feed" : "Start simulation"}</button>
    <svg className="w-full rounded-lg bg-slate-950" viewBox="0 0 640 132" aria-label="Rolling ECG trace">
      <polyline fill="none" stroke="#34d399" strokeWidth="1.5" points={beats.trace.map((v, i) => (640 - beats.trace.length + i) + "," + (66 - 10 * v)).join(" ")} />
    </svg>
    <p>Normal {beats.normal} &middot; Ectopic {beats.ectopic} &middot; Unclassified {beats.unknown} &middot; {beats.label}</p>
    {beats.streak >= 2 && <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">Consecutive abnormal beats detected. Clinical review required.</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
