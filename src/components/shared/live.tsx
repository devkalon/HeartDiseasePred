"use client";
import { useEffect, useState } from "react";

export function useLive() {
  const [online, setOnline] = useState(false);
  const [revision, refresh] = useState(0);
  const [scheduled, setScheduled] = useState<number>();
  const [alert, setAlert] = useState(false);
  useEffect(() => {
    const stream = new EventSource("/api/realtime/events");
    let timer: ReturnType<typeof setTimeout>;
    stream.onmessage = e => {
      setOnline(true);
      refresh(n => n + 1);
      if (e.data.startsWith("{")) setScheduled(JSON.parse(e.data).scheduled);
      if (e.data === "alert") {
        setAlert(true);
        clearTimeout(timer);
        timer = setTimeout(() => setAlert(false), 12000);
      }
    };
    stream.onerror = () => {
      setOnline(false);
      if (stream.readyState === EventSource.CLOSED) window.location.reload();
    };
    return () => { stream.close(); clearTimeout(timer) };
  }, []);
  const indicator = <div className="mb-3 flex items-center gap-2 text-xs text-slate-500 print:hidden">
    <span className={"h-2 w-2 rounded-full " + (online ? "bg-emerald-500" : "bg-amber-500")} />{online ? "Live" : "Connecting"}
    {scheduled !== undefined && <span>{scheduled} scheduled appointments</span>}
    {alert && <div role="alert" className="fixed left-4 sm:left-auto right-4 top-20 z-50 rounded-xl bg-red-800 p-4 text-white shadow-lg">High-risk or abnormal assessment. Review the patient’s results.</div>}
  </div>;
  return { revision, indicator };
}
