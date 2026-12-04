"use client";

import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";
import ChannelHeader from "@/components/ChannelHeader";
import Image from "next/image";
import ProjectCard from "@/components/ProjectCard";
import { GROUPS, IDEAS, STACK, STATUS_LABEL, UPDATED, type Status } from "@/data/projects";

const ORDER: Status[] = ["live", "building", "research", "paused", "done"];

export default function Portfolio() {
  const all = GROUPS.flatMap((g) => g.projects);
  const total = all.length;
  const live = all.filter((p) => p.status === "live").length;

  return (
    <>
      <ChannelHeader name="portfolio" topic="what I've built, what I'm building, and where each one has got to" />
      <div className="content-inner">
        <Reveal>
          <section className="pf-card" aria-label="About me">
            <Image className="pf-avatar" src="/avatar.png" alt="" width={84} height={84} priority />
            <div className="pf-main">
              <div className="pf-name-row">
                <h1 className="pf-name">Vasu</h1>
                <a className="pf-handle" href="https://github.com/VasuCoded" target="_blank" rel="noopener">
                  @VasuCoded
                </a>
              </div>
              <p className="pf-summary">
                Most of this exists for one reason: I wanted to know how the thing actually works, so I built one.
                Communities and the bots, sites and servers behind them, tools for students, and free machines kept
                running properly. Every card says where it&apos;s at; open any row on it for the details.
              </p>
              <div className="pf-actions">
                <a className="btn btn-fill btn-sm" href="https://github.com/VasuCoded" target="_blank" rel="noopener">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49l-.01-1.71c-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.5-1.11-1.5-.9-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.82c0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
              </svg>
                  github.com/VasuCoded ↗
                </a>
                <a className="btn btn-line btn-sm" href="https://github.com/VasuCoded/Portfolio-Website" target="_blank" rel="noopener">
                  This site&apos;s source ↗
                </a>
                <span className="pf-meta">
                  {total} projects · {live} live · updated {UPDATED}
                </span>
              </div>
            </div>
          </section>
        </Reveal>

        {/* ---------------- GROUPS ---------------- */}
        {GROUPS.map((g) => (
          <section className="section-gap proj-group" id={g.id} key={g.id}>
            <Reveal>
              <div className="block-head">
                <h2 className="block-tag"># {g.title}</h2>
                <p className="block-topic">
                  {g.topic} ·{" "}
                  {ORDER.map((s) => [s, g.projects.filter((p) => p.status === s).length] as const)
                    .filter(([, n]) => n)
                    .map(([s, n]) => `${n} ${STATUS_LABEL[s]}`)
                    .join(", ")}
                </p>
              </div>
            </Reveal>
            <div className="pcard-grid">
              {g.projects.map((p, i) => (
                <Reveal key={p.id} delay={0.03 * (i + 1)} className={p.wide ? "pcard-cell wide" : "pcard-cell"}>
                  <ProjectCard p={p} />
                </Reveal>
              ))}
            </div>
          </section>
        ))}

        {/* ---------------- IDEAS ---------------- */}
        <div className="section-gap">
          <Reveal>
            <div className="block-head">
              <div className="block-tag ideas-tag">✦ in the idea box</div>
              <p className="block-topic">not started yet, but living rent-free in my head</p>
            </div>
          </Reveal>
          <div className="idea-clouds">
            {IDEAS.map((idea, i) => (
              <Reveal key={idea.name} delay={0.04 + i * 0.06}>
                <div className="idea-cloud">
                  <div className="idea-cloud-name">{idea.name}</div>
                  <p>{idea.text}</p>
                  <div className="tech-chips">
                    {idea.chips.map((c) => (
                      <span key={c} className="tech-chip">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ---------------- STACK ---------------- */}
        <div className="section-gap">
          <Reveal>
            <div className="block-head">
              <div className="block-tag"># what I build with</div>
            </div>
          </Reveal>
          <Reveal delay={0.04}>
            <div className="tech-chips" style={{ marginTop: 14 }}>
              {STACK.map((t) => (
                <span key={t} className="tech-chip">
                  {t}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        {/* ---------------- EXPERIENCE ---------------- */}
        <div className="section-gap">
          <Reveal>
            <div className="block-head">
              <div className="block-tag">before the code · community &amp; events</div>
            </div>
          </Reveal>
          <div className="card-grid">
            <Reveal delay={0.04}>
              <div className="idea-row" style={{ borderStyle: "solid" }}>
                <span className="idea-tag">2023 · ~1yr</span>
                <p>
                  <strong>Event Manager, Not Your Type (Discord)</strong>: planned and hosted events for a
                  YouTuber&apos;s community, including a live integration pulling the creator&apos;s sub count straight
                  into the server.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="idea-row" style={{ borderStyle: "solid" }}>
                <span className="idea-tag">2024 · ~6mo</span>
                <p>
                  <strong>Event Team, Gohar&apos;s Guide (Discord)</strong>: events and day-to-day community management
                  for another creator&apos;s server.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
}
