"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STAGES, STATUS_LABEL, type Link as LinkT, type Part, type Project } from "@/data/projects";
import { useLab } from "@/lib/useLab";
import { service } from "@/lib/labs";

export function StatusTag({ status }: { status: Project["status"] }) {
  return (
    <span className={`status-tag st-${status}`}>
      <span className="dot-sm" aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** A small mark for what kind of thing a part is. */
function KindIcon({ kind }: { kind?: string }) {
  const k = kind ?? "";
  const common = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true } as const;
  if (k.includes("bot"))
    return (
      <svg {...common} strokeLinejoin="round">
        <rect x="4" y="8" width="16" height="12" rx="3" />
        <path d="M12 4v4M9 13h.01M15 13h.01M9.5 17h5" strokeLinecap="round" />
      </svg>
    );
  if (k.includes("minecraft"))
    return (
      <svg {...common} strokeLinejoin="round">
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
        <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
      </svg>
    );
  if (k.includes("website"))
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
      </svg>
    );
  if (k.includes("server"))
    return (
      <svg {...common} strokeLinejoin="round">
        <path d="M4 5h16v11H9l-5 4z" />
        <path d="M8 9.5h8M8 12.5h5" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg {...common} strokeLinecap="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function Links({ links }: { links: LinkT[] }) {
  return (
    <div className="spot-links">
      {links.map((l) =>
        l.href.startsWith("/") ? (
          <Link key={l.href} className={`btn ${l.primary ? "btn-fill" : "btn-line"} btn-sm`} href={l.href}>
            {l.label}
          </Link>
        ) : (
          <a key={l.href} className={`btn ${l.primary ? "btn-fill" : "btn-line"} btn-sm`} href={l.href} target="_blank" rel="noopener">
            {l.label}
          </a>
        ),
      )}
    </div>
  );
}

function Chips({ chips }: { chips: string[] }) {
  return (
    <div className="tech-chips">
      {chips.map((c) => (
        <span key={c} className="tech-chip">
          {c}
        </span>
      ))}
    </div>
  );
}

/** One piece of a project (its server, its bot, its website...): a row that opens on its own. */
function PartRow({ part, id }: { part: Part; id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`part${open ? " open" : ""}${part.kind ? "" : " plain"}`}>
      <button className="part-head" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={id}>
        {part.kind && (
          <span className="part-kind">
            <KindIcon kind={part.kind} />
            {part.kind}
          </span>
        )}
        <span className="part-text">
          <span className="part-name">{part.name}</span>
          {part.summary && <span className="part-sum">{part.summary}</span>}
        </span>
        <motion.span className="part-chev" animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} aria-hidden>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="part-body">
              {part.body}
              {part.chips && part.chips.length > 0 && <Chips chips={part.chips} />}
              {part.links && <Links links={part.links} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** The same feed #labs reads, boiled down to one line. */
function LiveReading() {
  const { data, receivedAt } = useLab();
  if (!data) return null;
  const down = data.services.filter((s) => !s.up).length;
  const stale = receivedAt - data.last_check > 600;
  const hunt = service(data, "hunter") && data.hunt && !data.hunt.done ? data.hunt.tries : null;
  return (
    <p className={`proj-live${down || stale ? " bad" : ""}`}>
      <span className="dot-sm" aria-hidden />
      {stale
        ? "the watcher has gone quiet"
        : down
          ? `${down} of ${data.services.length} checks failing right now`
          : `all ${data.services.length} checks passing right now`}
      {hunt !== null && ` · ${hunt.toLocaleString("en-IN")} asks for an Arm VM so far`}
    </p>
  );
}

function Mark({ p }: { p: Project }): ReactNode {
  return p.logo ? (
    <div className="spot-icon spot-icon-img">
      <Image src={p.logo} alt="" width={44} height={44} />
    </div>
  ) : (
    <div className="spot-icon" style={{ background: p.accent }}>
      {p.icon}
    </div>
  );
}

export default function ProjectCard({ p }: { p: Project }) {
  const parts: Part[] = p.parts ?? (p.fields ?? []).map((f) => ({ name: f.k, body: <p>{f.body}</p> }));
  return (
    <article className={`pcard${p.wide ? " wide" : ""}`} style={{ ["--accent" as string]: p.accent }} aria-labelledby={`${p.id}-t`}>
      <header className="pcard-head">
        <Mark p={p} />
        <div className="pcard-title">
          <div className="pcard-title-row">
            <h3 id={`${p.id}-t`}>{p.title}</h3>
            <StatusTag status={p.status} />
          </div>
          <p className="pcard-tagline">{p.tagline}</p>
        </div>
      </header>

      <div className="pcard-state">
        <div
          className={`proj-track st-${p.status}`}
          role="img"
          aria-label={`Stage: ${STAGES[p.stage]} (${p.stage + 1} of ${STAGES.length})`}
        >
          {STAGES.map((s, i) => (
            <span key={s} className={i <= p.stage ? "on" : ""} title={s} />
          ))}
          <em>{STAGES[p.stage]}</em>
        </div>
        <p className="proj-now">
          <span className="proj-now-k">now</span>
          {p.now}
          <span className="proj-touched"> · {p.touched}</span>
        </p>
        {p.live && <LiveReading />}
      </div>

      {parts.length > 0 && (
        <ul className="pcard-parts">
          {parts.map((part, i) => (
            <PartRow key={part.name} part={part} id={`${p.id}-part-${i}`} />
          ))}
        </ul>
      )}

      {(p.chips.length > 0 || p.links || p.note) && (
        <footer className="pcard-foot">
          {p.chips.length > 0 && <Chips chips={p.chips} />}
          {p.links && <Links links={p.links} />}
          {p.note && <p className="spot-private">{p.note}</p>}
        </footer>
      )}
    </article>
  );
}
