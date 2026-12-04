"use client";

import { useState } from "react";
import { clock, NAMES, traceWindow, type LabService, type LabSnapshot } from "@/lib/labs";

const W = 1000;
const H = 40;
const BASE = 31;
const TOP = 5;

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

/** One service's last 24 hours on a strip of chart paper. Hover or use the arrow keys to read it. */
export default function Trace({ s, data, tall }: { s: LabService; data: LabSnapshot; tall?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const { from, count, slotTime } = traceWindow(data);
  const { d, step, slots } = pen(s, from);

  return (
    <div className="trace">
      <div
        className={`trace-paper${tall ? " tall" : ""}`}
        tabIndex={0}
        role="group"
        aria-label={`${NAMES[s.id]?.name ?? s.id}, last 24 hours. Left and right arrow keys read it.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setAt((v) => Math.max(0, (v ?? count) - 1));
          else if (e.key === "ArrowRight") setAt((v) => Math.min(count - 1, (v ?? -1) + 1));
          else if (e.key === "Escape") setAt(null);
        }}
        onBlur={() => setAt(null)}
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
                className="trace-fault"
                x={i * step}
                width={step}
                y={TOP}
                height={BASE - TOP + 4}
                opacity={0.25 + (1 - ok) * 0.65}
              />
            ) : null,
          )}
          <path className="trace-ink" d={d} vectorEffect="non-scaling-stroke" />
        </svg>
        {at !== null && <i className="trace-hair" style={{ left: `${((at + 0.5) / count) * 100}%` }} />}
        <i className="trace-nib" key={data.last_check} />
      </div>
      <div className="trace-axis" aria-live="polite">
        {at !== null ? (
          <span className="trace-read">
            {clock(slotTime(at))} · {reading(s, at, from)}
          </span>
        ) : (
          <>
            <span>{clock(slotTime(0))}</span>
            <span>now</span>
          </>
        )}
      </div>
    </div>
  );
}
