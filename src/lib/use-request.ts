import { useEffect } from "react";

// Strict Mode can cancel its initial probe before network I/O starts.
export function useRequest(load: (signal: AbortSignal) => Promise<void>, revision = 0) {
  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void load(controller.signal);
    });
    return () => controller.abort();
  }, [load, revision]);
}
