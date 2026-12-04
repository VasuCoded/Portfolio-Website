"use client";

import { useEffect, useState } from "react";
import { useLab } from "@/lib/useLab";
import { clock, NAMES, nameOf, service, span, traceWindow, type LabService, type LabSnapshot } from "@/lib/labs";
import Monitor, { type ScreenState } from "@/components/labs/Monitor";
import Trace from "@/components/labs/Trace";

function useNow() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Math.floor(Date.now() / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const pct = (v: number | null | undefined) => (v === null || v === undefined ? "–" : `${v}%`);

/**
 * #labs as a desk: every monitor watches one thing, read live off the monitor VM.
 * Top shelf: the game server, the overview, the bots VM. Desk: the two bots and the watcher.
 * Lying on the desk: the outage notepad and a sticky note.
 */
export default function LabDesk() {
  const { data, failed } = useLab();
  const now = useNow();

  if (!data || !now) {
    return (
      <div className="desk">
        <div className="shelf">
          <Monitor label="labs" brand="VASU-00" state="off" wide off={failed ? "NO SIGNAL" : "WARMING UP"}>
            <p className="scr-sub">
              {failed ? "No signal from the monitor right now. This page keeps trying." : "Reading the monitor VM…"}
            </p>
          </Monitor>
        </div>
        <div className="desk-surface" />
      </div>
    );
  }

  const age = now - data.last_check;
  const silent = age > 600;
  const st = (s?: LabService): ScreenState => (silent || !s ? "off" : s.up ? "up" : "down");
  const noSignal = `NO SIGNAL · last seen ${span(age)} ago`;
  const { young } = traceWindow(data);
  const win = young ? "so far" : "24 h";

  const mc = service(data, "minecraft");
  const crafty = service(data, "crafty");
  const bridge = service(data, "bridge");
  const otr = service(data, "otr");
  const otrApi = service(data, "otr-api");
  const host = service(data, "bots-vm");
  const hunter = service(data, "hunter");
  const down = data.services.filter((s) => !s.up);

  return (
    <>
      <div className={`desk${silent ? " desk-silent" : ""}`}>
        {/* ---------- top shelf ---------- */}
        <div className="shelf">
          <Monitor
            label="minecraft"
            brand="MC-01"
            state={st(mc)}
            delay={0.15}
            off={noSignal}
            tag={mc ? pct(mc.day) + " " + win : undefined}
          >
            {mc ? (
              <>
                <p className="scr-big">
                  {!mc.up ? "down" : mc.players !== undefined ? `${mc.players}/${mc.max_players}` : "up"}
                  {mc.up && mc.players !== undefined && <small> playing</small>}
                </p>
                <Trace s={mc} data={data} />
                <p className="scr-row">
                  <span>Crafty panel</span>
                  <b className={crafty && !crafty.up ? "bad" : ""}>{crafty ? (crafty.up ? "up" : "down") : "–"}</b>
                </p>
              </>
            ) : (
              <p className="scr-sub">not reporting</p>
            )}
          </Monitor>

          <Monitor label="overview" brand="VASU-00" state={silent ? "off" : down.length ? "down" : "up"} wide off={noSignal} tag={`${clock(now)} IST`}>
            <p className={`scr-big${down.length && !silent ? " bad" : ""}`}>
              {silent
                ? `silent for ${span(age)}`
                : down.length
                  ? `${down.map((s) => nameOf(s.id)).join(", ")} down`
                  : `all ${data.services.length} checks passing`}
            </p>
            <p className="scr-sub">
              last check {span(age)} ago{failed && !silent ? " · reconnecting" : ""} · checks every{" "}
              {Math.round(data.every_s / 60)} min
            </p>
            <ul className="scr-checks">
              {Object.keys(NAMES)
                .map((id) => service(data, id))
                .filter((s): s is LabService => Boolean(s))
                .map((s) => (
                  <li key={s.id} className={s.up ? "" : "bad"}>
                    <i aria-hidden />
                    <span>{nameOf(s.id)}</span>
                    <b>{s.up ? pct(s.day) : `down ${span(now - s.since)}`}</b>
                  </li>
                ))}
            </ul>
          </Monitor>

          <Monitor label="bots-vm" brand="ORCL-01" state={st(host)} delay={0.3} off={noSignal} tag={host ? pct(host.day) + " " + win : undefined}>
            <Memory data={data} />
          </Monitor>
        </div>
        <div className="shelf-board" aria-hidden />

        {/* ---------- desk ---------- */}
        <div className="shelf">
          <BotScreen label="bridge-bot" brand="AH-02" s={bridge} data={data} st={st(bridge)} off={noSignal} delay={0.45} win={win} />
          <BotScreen
            label="otr-bot"
            brand="OTR-03"
            s={otr}
            data={data}
            st={st(otr)}
            off={noSignal}
            delay={0.55}
            win={win}
            extra={
              otrApi && (
                <p className="scr-row">
                  <span>staff API</span>
                  <b className={otrApi.up ? "" : "bad"}>{otrApi.up ? "up" : "down"}</b>
                </p>
              )
            }
          />
          <Monitor label="monitor-vm" brand="ORCL-02" state={silent ? "off" : "up"} delay={0.65} off={noSignal} tag="the watcher">
            <p className="scr-big">
              up {span(data.monitor_vm.uptime_s)}
            </p>
            <p className="scr-sub">
              {data.monitor_vm.mem_avail_mb} MB free · watching for {span(data.now - data.watching_since)}
            </p>
            {data.hunt && (
              <div className={`hunt${hunter && !hunter.up ? " bad" : ""}`}>
                <p className="scr-sub">{data.hunt.done ? "tries until Oracle said yes" : "times it has asked Oracle for a free Arm VM"}</p>
                <p className="odo" role="img" aria-label={`${data.hunt.tries} tries`}>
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
              </div>
            )}
          </Monitor>
        </div>

        {/* ---------- on the desk ---------- */}
        <div className="desk-surface">
          <Notepad data={data} />
          <p className="sticky">
            checks every 2 min.
            <br />
            2 fails in a row → it DMs me.
            <br />
            sees counts, never messages.
          </p>
        </div>
      </div>

      <details className="lab-details">
        <summary>Read the desk as a table</summary>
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
            {data.services.map((s) => (
              <tr key={s.id}>
                <td>{nameOf(s.id)}</td>
                <td>{s.up ? "up" : "down"}</td>
                <td>{pct(s.day)}</td>
                <td>{pct(s.month)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function BotScreen({
  label,
  brand,
  s,
  data,
  st,
  off,
  delay,
  win,
  extra,
}: {
  label: string;
  brand: string;
  s?: LabService;
  data: LabSnapshot;
  st: ScreenState;
  off: string;
  delay: number;
  win: string;
  extra?: React.ReactNode;
}) {
  return (
    <Monitor label={label} brand={brand} state={st} delay={delay} off={off} tag={s ? pct(s.day) + " " + win : undefined}>
      {s ? (
        <>
          <p className="scr-big">
            {s.up ? "running" : "down"}
            {s.up && s.started ? <small> {span(data.now - s.started)}</small> : null}
          </p>
          <Trace s={s} data={data} />
          <p className="scr-row">
            <span>{NAMES[s.id]?.unit ? `spikes: ${NAMES[s.id].unit}` : NAMES[s.id]?.what}</span>
            <b>{s.mem_mb ? `${s.mem_mb} MB` : ""}</b>
          </p>
          {extra}
        </>
      ) : (
        <p className="scr-sub">not reporting</p>
      )}
    </Monitor>
  );
}

/** Where the bots VM's 1 GB goes. */
function Memory({ data }: { data: LabSnapshot }) {
  const total = data.monitor_vm.mem_total_mb; // both VMs are the same free shape
  const vm = data.bots_vm;
  const bots = data.services.filter((s) => s.mem_mb);
  const free = vm.mem_avail_mb ?? 0;
  const system = Math.max(0, total - free - bots.reduce((n, s) => n + (s.mem_mb ?? 0), 0));
  const parts = [
    ...bots.map((s) => ({ key: s.id, name: nameOf(s.id), mb: s.mem_mb ?? 0 })),
    { key: "system", name: "Linux + rest", mb: system },
    { key: "free", name: "free", mb: free },
  ];
  return (
    <>
      <p className="scr-big">
        {free} MB<small> free of {total}</small>
      </p>
      <div className="memb" role="img" aria-label={parts.map((p) => `${p.name} ${p.mb} MB`).join(", ")}>
        {parts.map((p) => (
          <span key={p.key} className={`mem-${p.key}`} style={{ flexGrow: Math.max(p.mb, 1) }} title={`${p.name}: ${p.mb} MB`} />
        ))}
      </div>
      <ul className="memb-key">
        {parts.map((p) => (
          <li key={p.key}>
            <i className={`mem-${p.key}`} />
            {p.name} <b>{p.mb}</b>
          </li>
        ))}
      </ul>
      <p className="scr-row">
        <span>
          load {(vm.load1 ?? 0).toFixed(2)} · disk {vm.disk_pct ?? "–"}%
        </span>
        <b>up {Math.floor((vm.uptime_s ?? 0) / 86400)}d</b>
      </p>
    </>
  );
}

function Notepad({ data }: { data: LabSnapshot }) {
  return (
    <section className="notepad" aria-labelledby="notepad-h">
      <h3 id="notepad-h">Outages</h3>
      {data.incidents.length === 0 ? (
        <p>None since the monitor started watching, {span(data.now - data.watching_since)} ago.</p>
      ) : (
        <ul>
          {data.incidents.map((x) => (
            <li key={`${x.id}${x.start}`}>
              <time>
                {new Date(x.start * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })}{" "}
                {clock(x.start)}
              </time>
              <span>{nameOf(x.id)}</span>
              <span>{x.end ? `down ${span(x.end - x.start)}` : "still down"}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
