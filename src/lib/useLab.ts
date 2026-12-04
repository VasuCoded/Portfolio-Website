"use client";

import { useEffect, useState } from "react";
import type { LabSnapshot } from "@/lib/labs";

const POLL_MS = 60000;

/** Polls /api/labs. Keeps the last snapshot when a poll fails. */
export function useLab() {
  const [data, setData] = useState<LabSnapshot | null>(null);
  const [failed, setFailed] = useState(false);
  /** When the last snapshot arrived, in epoch seconds. */
  const [receivedAt, setReceivedAt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const res = await fetch("/api/labs");
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as LabSnapshot;
        if (!cancelled) {
          setData(json);
          setReceivedAt(Math.floor(Date.now() / 1000));
          setFailed(false);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return { data, failed, receivedAt };
}
