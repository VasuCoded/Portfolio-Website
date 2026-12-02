/** The JSON `monitor.py public` prints on the monitor VM (and /api/labs passes on). */
export type LabService = {
  id: string;
  up: boolean;
  since: number;
  day: number | null;
  month: number | null;
  /** Share of checks that passed per slot, null where nothing was recorded. */
  slots: (number | null)[];
  /** Activity per slot; only for services that publish any. */
  trace?: (number | null)[];
  mem_mb?: number;
  started?: number;
  players?: number;
  max_players?: number;
};

export type LabSnapshot = {
  now: number;
  last_check: number;
  every_s: number;
  watching_since: number;
  slot_s: number;
  slots_start: number;
  services: LabService[];
  incidents: { id: string; start: number; end: number | null }[];
  bots_vm: Partial<{ uptime_s: number; load1: number; mem_avail_mb: number; swap_used_mb: number; disk_pct: number }>;
  monitor_vm: { uptime_s: number; mem_avail_mb: number; mem_total_mb: number };
  hunt: { tries: number; done: boolean } | null;
};

export function span(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  if (s >= 86400) return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  if (s >= 60) return `${Math.floor(s / 60)}m`;
  return `${s}s`;
}

export function clock(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}
