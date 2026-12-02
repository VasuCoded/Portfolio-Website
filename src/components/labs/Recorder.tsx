"use client";

import { useState } from "react";
import { clock, type LabService, type LabSnapshot } from "@/lib/labs";

export const NAMES: Record<string, { name: string; what: string; unit?: string }> = {
  minecraft: { name: "Minecraft server", what: "After Hours SMP", unit: "players" },
  crafty: { name: "Crafty panel", what: "its control panel" },
  bridge: { name: "Bridge bot", what: "Minecraft to Discord", unit: "AI calls" },
  otr: { name: "OTR bot", what: "Off The Record", unit: "AI calls and posts" },
  "otr-api": { name: "OTR staff API", what: "behind the staff desk" },
  daybook: { name: "Daybook", what: "diary bot, in testing" },
  whatsapp: { name: "WhatsApp link", what: "Daybook's connection" },
  "bots-vm": { name: "Bots VM", what: "where the bots live" },
  hunter: { name: "VM hunter", what: "asks Oracle for more" },
};

const W = 1000;
const H = 40;
const BASE = 31;
const TOP = 5;
const MIN_SLOTS = 12;

/** The pen line: flat while checks pass, a spike where there was activity, lifted where nothing was recorded. */
function pen(s: LabService, from: number) {
  const slots = s.slots.slice(from);
  const trace = s.trace?.slice(from);
  const step = W / slots.length;
  const max = Math.max(1, ...(trace ?? []).map((v) => v ?? 0));
  let d = "";
  let on = false;
  slots.forEach((ok, i) => {
    if (ok === null || ok < 0.5) {
      on = false;
      return;
    }
    const x = i * step;
    if (!on) d += `M${x.toFixed(1)} ${BASE}`;
    on = true;
    const v = trace?.[i] ?? 0;
    if (v > 0) {
      const y = BASE - (v / max) * (BASE - TOP);
      d += `L${(x + step * 0.35).toFixed(1)} ${BASE}L${(x + step * 0.5).toFixed(1)} ${y.toFixed(1)}L${(x + step * 0.65).toFixed(1)} ${BASE}`;
    }
    d += `L${(x + step).toFixed(1)} ${BASE}`;
  });
  return { d, step, slots };
}

function reading(s: LabService, i: number, from: number) {
  const ok = s.slots[from + i];
  if (ok === null || ok === undefined) return "not recorded";
  const v = s.trace?.[from + i];
  const unit = NAMES[s.id]?.unit;
  const state = ok === 1 ? "up" : ok === 0 ? "down" : `${Math.round(ok * 100)}% of checks passed`;
  return unit && v !== null && v !== undefined ? `${state}, ${v} ${unit}` : state;
}

export default function Recorder({ data, silent }: { data: LabSnapshot; silent: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const n = data.services[0]?.slots.length ?? 0;
  // While the monitor is younger than a day, don't show hours it never saw.
  const firstSeen = Math.max(0, Math.floor((data.watching_since - data.slots_start) / data.slot_s));
  const from = Math.max(0, Math.min(firstSeen, n - MIN_SLOTS));
  const count = n - from;
  const slotTime = (i: number) => data.slots_start + (from + i) * data.slot_s;

  const young = data.now - data.watching_since < 86400;
  const services = Object.keys(NAMES)
    .map((id) => data.services.find((s) => s.id === id))
    .filter((s): s is LabService => Boolean(s));

  return (
    <div className={`rec${silent ? " silent" : ""}`}>
      <div
        className="rec-rows"
        role="group"
        tabIndex={0}
        aria-label="Chart recorder. Use the left and right arrow keys to read it."
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setAt((v) => Math.max(0, (v ?? count) - 1));
          else if (e.key === "ArrowRight") setAt((v) => Math.min(count - 1, (v ?? -1) + 1));
          else if (e.key === "Escape") setAt(null);
        }}
        onBlur={() => setAt(null)}
      >
        {services.map((s) => {
          const { d, step, slots } = pen(s, from);
          return (
            <div className={`rec-row${s.up ? "" : " down"}`} key={s.id}>
              <div className="rec-name">
                <strong>{NAMES[s.id].name}</strong>
                <span>{NAMES[s.id].what}</span>
              </div>
              <div
                className="rec-paper"
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setAt(Math.max(0, Math.min(count - 1, Math.floor(((e.clientX - r.left) / r.width) * count))));
                }}
                onPointerLeave={() => setAt(null)}
              >
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
                  {slots.map((ok, i) =>
                    ok !== null && ok < 1 ? (
                      <rect
                        key={i}
                        className="rec-fault"
                        x={i * step}
                        width={step}
                        y={TOP}
                        height={BASE - TOP + 4}
                        opacity={0.25 + (1 - ok) * 0.65}
                      />
                    ) : null,
                  )}
                  <path className="rec-ink" d={d} vectorEffect="non-scaling-stroke" />
                </svg>
                {at !== null && <i className="rec-hair" style={{ left: `${((at + 0.5) / count) * 100}%` }} />}
                <i className="rec-nib" key={data.last_check} />
              </div>
              <div className="rec-val">
                {at !== null ? (
                  <span>{reading(s, at, from)}</span>
                ) : (
                  <>
                    <strong>
                      {!s.up
                        ? "down"
                        : s.id === "minecraft" && s.players !== undefined
                          ? `${s.players}/${s.max_players} on`
                          : "up"}
                    </strong>
                    <span>{s.day === null ? "" : `${s.day}% ${young ? "so far" : "in 24 h"}`}</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="rec-axis">
        <span>{clock(slotTime(0))}</span>
        <span>
          {at !== null ? `${clock(slotTime(at))} to ${clock(slotTime(at + 1))}` : "spikes are activity, red is a failed check"}
        </span>
        <span>now</span>
      </div>
      <details className="rec-details">
        <summary>Read it as a table</summary>
        <table className="lab-table">
          <thead>
            <tr>
              <th>Check</th>
              <th>Now</th>
              <th>24 h</th>
              <th>30 days</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td>{NAMES[s.id].name}</td>
                <td>{s.up ? "up" : "down"}</td>
                <td>{s.day ?? "–"}%</td>
                <td>{s.month ?? "–"}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
