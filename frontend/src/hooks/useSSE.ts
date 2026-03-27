import { useEffect, useCallback } from "react";

type SSEEvent = {
  type: string;
  payload?: unknown;
};

export function useSSE(onEvent: (event: SSEEvent) => void) {
  const stableOnEvent = useCallback(onEvent, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let es: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      es = new EventSource("/api/events");

      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data) as SSEEvent;
          stableOnEvent(data);
        } catch {
          // ignore parse errors
        }
      };

      es.onerror = () => {
        es?.close();
        retryTimer = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      es?.close();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [stableOnEvent]);
}
