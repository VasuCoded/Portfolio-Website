"use client";

import { useEffect, useState } from "react";
import { useLab } from "@/lib/useLab";
import { clock, span, type LabSnapshot } from "@/lib/labs";
import Recorder, { NAMES } from "@/components/labs/Recorder";

export default function LabBoard() {
  const { data, failed } = useLab();
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(Math.floor(Date.now() / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!data || !now) {
    return (
      <div className="lab-panel lab-blank">
        {failed ? "No signal from the monitor right now. This page keeps trying." : "Reading the recorder…"}
      </div>
    );
  }

  const age = now - data.last_check;
  const silent = age > 600;
  const down = data.services.filter((s) => !s.up);

  return (
    <>
      <div className="lab-panel">
        <div className="lab-head">
          <div>
            <p className={`lab-verdict${silent || down.length ? " bad" : ""}`}>
              {silent
                ? `Monitor silent for ${span(age)}`
                : down.length
                  ? `${down.map((s) => NAMES[s.id]?.name ?? s.id).join(", ")} down`
                  : `All ${data.services.length} checks passing`}
            </p>
            <p className="lab-sub">
              {silent ? "Everything below is the last thing it wrote down." : `Last check ${span(age)} ago`}
              {failed && !silent ? " · reconnecting" : ""}
            </p>
          </div>
          <span className="lab-clock">{clock(now)} IST</span>
        </div>
        <Recorder data={data} silent={silent} />
      </div>
      <Machines data={data} />
      <Log data={data} />
    </>
  );
}

function Machines({ data }: { data: LabSnapshot }) {
  const total = data.monitor_vm.mem_total_mb; // both VMs are the same free shape
  const vm = data.bots_vm;
  const bots = data.services.filter((s) => s.mem_mb);
  const free = vm.mem_avail_mb ?? 0;
  const system = Math.max(0, total - free - bots.reduce((n, s) => n + (s.mem_mb ?? 0), 0));
  const parts = [
    ...bots.map((s) => ({ key: s.id, name: NAMES[s.id]?.name ?? s.id, mb: s.mem_mb ?? 0, up: s.started })),
    { key: "system", name: "Linux and the rest", mb: system, up: undefined },
    { key: "free", name: "Free", mb: free, up: undefined },
  ];
  return (
    <div className="section-gap lab-machines">
      <section>
        <h3 className="lab-h">Bots VM, all {total} MB of it</h3>
        <div className="lab-mem" role="img" aria-label={parts.map((p) => `${p.name} ${p.mb} MB`).join(", ")}>
          {parts.map((p) => (
            <span key={p.key} className={`mem-${p.key}`} style={{ flexGrow: p.mb }} title={`${p.name}: ${p.mb} MB`} />
          ))}
        </div>
        <table className="lab-table">
          <tbody>
            {parts.map((p) => (
              <tr key={p.key}>
                <td>
                  <i className={`mem-${p.key}`} />
                  {p.name}
                </td>
                <td>{p.up ? `running ${span(data.now - p.up)}` : ""}</td>
                <td>{p.mb} MB</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="lab-note">
          Up {span(vm.uptime_s ?? 0)}, load {(vm.load1 ?? 0).toFixed(2)}, disk {vm.disk_pct}% full.
        </p>
      </section>
      <section>
        <h3 className="lab-h">Monitor VM</h3>
        <p className="lab-note">
          Up {span(data.monitor_vm.uptime_s)} with {data.monitor_vm.mem_avail_mb} MB free. It messages me on Discord when
          something stays down for two checks.
        </p>
        {data.hunt && (
          <>
            <h3 className="lab-h lab-h2">{data.hunt.done ? "The bigger VM" : "Still hunting a bigger VM"}</h3>
            <p className="lab-odo" role="img" aria-label={`${data.hunt.tries} tries`}>
              {String(data.hunt.tries)
                .padStart(5, "0")
                .split("")
                .map((d, i) => (
                  <span key={i} aria-hidden>
                    <b style={{ transform: `translateY(-${Number(d) * 10}%)` }}>
                      {"0123456789".split("").map((n) => (
                        <em key={n}>{n}</em>
                      ))}
                    </b>
                  </span>
                ))}
            </p>
            <p className="lab-note">
              {data.hunt.done ? "tries until Oracle said yes." : "times a script has asked Oracle for a free Arm machine."}
            </p>
          </>
        )}
      </section>
    </div>
  );
}

function Log({ data }: { data: LabSnapshot }) {
  return (
    <section className="section-gap">
      <h3 className="lab-h">Outages</h3>
      {data.incidents.length === 0 ? (
        <p className="lab-note">None since the monitor started watching, {span(data.now - data.watching_since)} ago.</p>
      ) : (
        <ul className="lab-log">
          {data.incidents.map((x) => (
            <li key={`${x.id}${x.start}`}>
              <time>
                {new Date(x.start * 1000).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  timeZone: "Asia/Kolkata",
                })}{" "}
                {clock(x.start)}
              </time>
              <span>{NAMES[x.id]?.name ?? x.id}</span>
              <span>{x.end ? `down ${span(x.end - x.start)}` : "still down"}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
