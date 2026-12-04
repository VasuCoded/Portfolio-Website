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

/** What each check is called on the page. Order is the order of the overview list. */
export const NAMES: Record<string, { name: string; what: string; unit?: string }> = {
  minecraft: { name: "Minecraft server", what: "After Hours SMP", unit: "players" },
  crafty: { name: "Crafty panel", what: "its control panel" },
  bridge: { name: "Bridge bot", what: "Minecraft to Discord", unit: "AI calls" },
  otr: { name: "OTR bot", what: "Off The Record", unit: "AI calls and posts" },
  "otr-api": { name: "OTR staff API", what: "behind the staff desk" },
  "bots-vm": { name: "Bots VM", what: "where the bots live" },
  hunter: { name: "VM hunter", what: "asks Oracle for more" },
};

export const nameOf = (id: string) => NAMES[id]?.name ?? id;

export function service(d: LabSnapshot, id: string) {
  return d.services.find((s) => s.id === id);
}

/** The 24 h window the traces draw. While the monitor is younger than a day, hours it never saw are left out. */
export function traceWindow(d: LabSnapshot, minSlots = 12) {
  const n = d.services[0]?.slots.length ?? 0;
  const firstSeen = Math.max(0, Math.floor((d.watching_since - d.slots_start) / d.slot_s));
  const from = Math.max(0, Math.min(firstSeen, n - minSlots));
  return {
    from,
    count: n - from,
    slotTime: (i: number) => d.slots_start + (from + i) * d.slot_s,
    young: d.now - d.watching_since < 86400,
  };
}
