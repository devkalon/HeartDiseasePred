"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRequest } from "@/lib/use-request";

export function useData<T>(path: string, revision = 0) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useRequest(useCallback(async (signal: AbortSignal) => {
    setFailed(false);
    try {
      const response = await fetch(path, { signal, cache: "no-store" });
      if (!response.ok) throw Error();
      const value = await response.json();
      if (!signal.aborted) setData(value);
    } catch {
      if (!signal.aborted) {
        setFailed(true);
        setData(undefined);
      }
    }
  }, [path]), revision + retry);
  return {
    data, reload: () => setRetry(n => n + 1),
    status: failed ? <p role="alert">We couldn’t load this information. Check your connection. <Button variant="outline" onClick={() => setRetry(n => n + 1)}>Try again</Button></p>
      : !data ? <p role="status">Loading...</p> : null
  };
}
