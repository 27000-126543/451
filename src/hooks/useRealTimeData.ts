import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";

export function useRealTimeData(enabled = true, intervalMs = 5000) {
  const tick = useAppStore((s) => s.tickRealtime);
  const check = useAppStore((s) => s.checkSuggestionTimeout);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    ref.current = window.setInterval(() => {
      tick();
      check();
    }, intervalMs);
    return () => {
      if (ref.current) window.clearInterval(ref.current);
    };
  }, [enabled, intervalMs, tick, check]);
}
