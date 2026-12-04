import type { ReactNode } from "react";
import { CollabIcon, PaperIcon, ServerIcon, LensIcon, BookIcon } from "@/components/ProjectIcons";

/**
 * Everything #portfolio shows. Update `status`, `now` and `touched` when a project moves,
 * and bump UPDATED.
 */
export const UPDATED = "4 Dec 2026";

export type Status = "live" | "building" | "research" | "paused" | "done";

/** Where a project has got to, whatever its status: thought up, being built, out in the world, kept running. */
export const STAGES = ["idea", "building", "shipped", "running"] as const;

export type Project = {
  id: string;
  title: string;
  logo?: string;
  icon?: ReactNode;
  accent: string;
  tagline: string;
  status: Status;
  stage: 0 | 1 | 2 | 3;
  /** One line: what is happening with it right now. */
  now: string;
  /** Month it was last worked on. */
  touched: string;
  /** Show the live #labs reading on this card. */
  live?: boolean;
  /** Full-width card. */
  wide?: boolean;
  /** Sections shown as a list on the card; each opens on its own. */
  parts?: Part[];
  /** Plain sections, for projects that are one thing. */
  fields?: { k: string; body: ReactNode }[];
  chips: string[];
  links?: Link[];
  note?: string;
};

export type Link = { label: string; href: string; primary?: boolean };

export type Part = {
  /** what this piece is: "discord server", "discord bot", "website", ... */
  kind?: string;
  name: string;
  summary?: string;
  body: ReactNode;
  chips?: string[];
  links?: Link[];
};

export type Group = { id: string; title: string; topic: string; projects: Project[] };

export const STATUS_LABEL: Record<Status, string> = {
  live: "live",
  building: "building",
  research: "researching",
  paused: "paused",
  done: "done",
};

export const GROUPS: Group[] = [
  {
    id: "communities",
    title: "communities I run",
    topic: "Discord servers, and everything I've built around them",
    projects: [
      {
        id: "otr",
        title: "Off The Record",
        logo: "/projects/otr.png",
        accent: "#5B5F97",
        wide: true,
        tagline:
          "A Discord server for people our age to hang out, show off their hobbies and argue about anything. I built the server, the bot that runs it, and its website.",
        status: "live",
        stage: 3,
        now: "Relaunched on 30 Nov as a hangout first: hobby channels, interest roles and a Friday game night, with debates as events.",
        touched: "Nov 2026",
        parts: [
          {
            kind: "discord server",
            name: "The server",
            summary: "Hobbies, a show-off gallery, game nights and debates on anything, with a real moderation setup.",
            body: (
              <>
                <p>
                  I built and run it: a charter and nine-section rules, a moderation team with a public mod log, and
                  anonymous reports. Debate-only wasn&apos;t working, so on 30 Nov I rebuilt it around a hangout: a
                  hobbies forum tagged by interest, a show-off gallery, opt-in interest roles, voice rooms and a weekly
                  game night. Debates stayed, as events, on any subject.
                </p>
                <p>
                  The whole server, every channel, role and permission, is defined in one file that a setup script
                  builds it from. Re-running it changes nothing unless the file changed.
                </p>
              </>
            ),
            links: [{ label: "Join the server ↗", href: "https://discord.gg/ffcHnuTqPP", primary: true }],
          },
          {
            kind: "discord bot",
            name: "OTR bot",
            summary: "Entry quiz, rules and guides, debates, game nights and a public mod log, in one bot.",
            body: (
              <>
                <ul className="part-list">
                  <li>
                    <b>Entry gate:</b> new members answer a random question about the rules before they get in, then
                    pick their interests.
                  </li>
                  <li>
                    <b>Living docs:</b> the charter, rules and guides are posted from JSON and edited in place when the
                    file changes.
                  </li>
                  <li>
                    <b>Debates:</b> topic votes, before/after polls, Open and Closed tags, promoting a community debate
                    to an official one, posting results.
                  </li>
                  <li>
                    <b>Game night:</b> creates the weekly Discord event, reminds people an hour before, and staff can
                    set the game or skip a week.
                  </li>
                  <li>
                    <b>Mod log:</b> every moderation action becomes a public entry where the moderator shows only as
                    &ldquo;Staff&rdquo;; the named copy stays private.
                  </li>
                </ul>
                <p>One bot that replaced the three I started with, running on my own Oracle VM with push-to-deploy.</p>
              </>
            ),
            chips: ["discord.js v14", "Node.js", "Forum channels", "Scheduled events", "Gemini"],
          },
          {
            kind: "website",
            name: "offtherecord-otr.vercel.app",
            summary: "A landing page for newcomers and a staff-only desk that acts through the bot.",
            body: (
              <>
                <p>
                  Newcomers get the server explained before they join. Staff sign in with Discord and get a desk to
                  approve, moderate and manage the team, and every action goes through the bot, so it lands in Discord
                  exactly as if they&apos;d done it there.
                </p>
                <p>
                  The site reaches the bot over an SSH key that can open one local port and nothing else, and every
                  request is signed and re-checks the person&apos;s roles live.
                </p>
              </>
            ),
            chips: ["Next.js", "Discord OAuth", "SSH tunnel", "HMAC", "Vercel"],
            links: [{ label: "Website ↗", href: "https://offtherecord-otr.vercel.app", primary: true }],
          },
        ],
        chips: [],
        note: "Repos are private for now.",
      },
      {
        id: "afterhours",
        title: "After Hours",
        logo: "/projects/afterhours.png",
        accent: "#4E7A34",
        wide: true,
        tagline:
          "A ~120-person Hinglish Discord server. I set up its Minecraft server, built the bot that ties the two together, and built its members-only website.",
        status: "live",
        stage: 3,
        now: "Designing a trading village in a creative copy of the world before it goes onto the server.",
        touched: "Dec 2026",
        parts: [
          {
            kind: "discord server",
            name: "The server",
            summary: "A ~120-member Hinglish hangout, and the reason everything below exists.",
            body: (
              <p>
                A friend group that grew into a proper community, mostly chatting in Hinglish. Everything else on this
                card is built for it: a Minecraft world to play in together, a bot that keeps the chat alive, and a
                website that remembers the server&apos;s history.
              </p>
            ),
          },
          {
            kind: "minecraft server",
            name: "After Hours SMP",
            summary: "Fabric 26.3, run entirely through a web panel, with big builds generated from code.",
            body: (
              <>
                <p>
                  It runs on a friend&apos;s VPS and all I have is its Crafty Controller web panel: no SSH, no plugin
                  access. I configure everything through the panel&apos;s API: homes and teleports, real permissions
                  instead of handing out op (LuckPerms), proper skins on an offline-mode server, graves that keep your
                  items, and Lithium and FerriteCore to keep it light.
                </p>
                <p>
                  The big builds (a base, an iron farm, a villager breeder, an enderman farm in the End) are generated
                  with Python in a singleplayer copy of the world, walked and checked there, then pasted onto the live
                  server through the console, a slice at a time, with an undo saved first.
                </p>
              </>
            ),
            chips: ["Fabric", "Crafty API", "LuckPerms", "Python", "NBT / structures"],
          },
          {
            kind: "discord bot",
            name: "After Hours bot",
            summary: "Bridges Discord and Minecraft, plus party games, daily reminders and an \u201cevil AI\u201d.",
            body: (
              <>
                <ul className="part-list">
                  <li>
                    <b>Two-way chat bridge:</b> game chat shows up in Discord under each player&apos;s name and skin
                    head, Discord replies appear in game. Joins, deaths, advancements and server up/down/crash posts,
                    with the live player count in the channel topic. The bot never touches the game: it reads the
                    console over the panel&apos;s websocket and answers with <code>tellraw</code>.
                  </li>
                  <li>
                    <b>Self-serve whitelist:</b> <code>/whitelist add</code> links one Minecraft name to each Discord
                    account. Vanilla stores Mojang UUIDs that never match offline-mode players, which would have locked
                    everyone out, so the bot writes the offline UUIDs (an MD5 of{" "}
                    <code>OfflinePlayer:&lt;name&gt;</code>) itself and hot-reloads.
                  </li>
                  <li>
                    <b>/game:</b> truth or dare, would you rather and more, about 580 prompts, played in a thread with
                    turns and buttons.
                  </li>
                  <li>
                    <b>Evil AI:</b> chimes into chat, roasts, answers when you mention it, and drops a random fact when
                    the chat goes dead at night. It only ever sees placeholders like User1, never real names, and has a
                    daily cap.
                  </li>
                  <li>
                    <b>Fake /ban:</b> mods &ldquo;ban&rdquo; someone, an AI writes a ridiculous ruling, nobody is
                    actually banned.
                  </li>
                  <li>
                    <b>Daily reminders:</b> opt-in pings at noon or midnight for the daily games the server plays.
                  </li>
                </ul>
              </>
            ),
            chips: ["discord.js v14", "Node.js", "WebSocket", "SQLite", "Groq · Gemini", "GitHub Actions"],
          },
          {
            kind: "website",
            name: "afterhours-discord.vercel.app",
            summary: "Members-only: anonymous reviews of each other, AI-written reports, and the server's history.",
            body: (
              <>
                <p>
                  Members sign in with Discord (the site checks they&apos;re actually in the server), then fill in a
                  &ldquo;vibe check&rdquo; about each other: open writing, hypotheticals and one-liners. Each member
                  page turns that into a report with an AI summary, anonymous comments, and their own file from the
                  server&apos;s history.
                </p>
                <p>
                  Nobody, admins included, can see who wrote what. Writers can switch on &ldquo;disguise my
                  writing&rdquo; so an AI rewords their answers. A build pipeline turns raw chat exports into eleven
                  chapters of history: an iconic-messages wall, month-by-month charts, a &ldquo;Who said it?&rdquo;
                  game, head-to-heads and a numbers table.
                </p>
              </>
            ),
            chips: ["Next.js 16", "Server Actions", "Supabase", "Postgres", "Discord OAuth", "Motion"],
            links: [{ label: "Live site ↗", href: "https://afterhours-discord.vercel.app", primary: true }],
          },
        ],
        chips: [],
        note: "The website's members area is behind Discord sign-in. Repos are private.",
      },
    ],
  },
  {
    id: "students",
    title: "for students",
    topic: "things I wish I'd had for school and exams",
    projects: [
      {
        id: "paperflow",
        title: "PaperFlow",
        icon: <PaperIcon />,
        accent: "#40617D",
        tagline:
          "Printed CBSE question papers from a reviewed bank, and practice built from each student's mistakes.",
        status: "live",
        stage: 2,
        now: "Built and online, invite-only. Next: proper backups before any real student data goes in.",
        touched: "Oct 2026",
        fields: [
          {
            k: "What it does",
            body: (
              <>
                A multi-tenant question bank and mistake-practice platform for classes 9 to 12. Tests stay on paper:
                teachers generate and print them, students log which questions they got wrong, and the app turns those
                mistakes into practice on exactly those topics. No scores, no ranks.
              </>
            ),
          },
          {
            k: "Under the hood",
            body: (
              <>
                A paper generator with a multi-set shuffle engine (up to four sets of one paper, each with its own
                print-ready answer key). Every institute&apos;s data is walled off with row-level security in Postgres,
                not just in the app. Maths and chemistry render server-side with KaTeX. 275 tests.
              </>
            ),
          },
        ],
        chips: ["Next.js", "TypeScript", "Supabase", "Postgres · RLS", "KaTeX", "Vercel"],
        links: [
          { label: "Live site ↗", href: "https://paperflowindia.vercel.app/", primary: true },
          { label: "GitHub ↗", href: "https://github.com/VasuCoded/PaperFlow" },
        ],
        note: "Accounts are invite-only, so the live link opens at a sign-in page.",
      },
      {
        id: "kyunki",
        title: "Kyunki",
        icon: <BookIcon />,
        accent: "#A67C27",
        tagline:
          "Concept-first learning for CBSE classes 9 to 12, chapter by chapter in NCERT order, in Hinglish and English. You play with the idea before you read the definition.",
        status: "building",
        stage: 1,
        now: "Writing Class 10 Science, Life Processes. Two chapters done; not online yet.",
        touched: "Nov 2026",
        fields: [
          {
            k: "The idea",
            body: (
              <>
                Every chapter is built around small widgets and narrated explainers that you poke at until the rule
                makes sense, then the textbook version. Around it: a syllabus tracker for every NCERT chapter, a formula
                sheet, notes and bookmarks, and a checkpoint mode that stops you skimming.
              </>
            ),
          },
          {
            k: "How it's built",
            body: (
              <>
                Plain HTML, CSS and JavaScript with no build step and no accounts: progress lives in the browser, so
                it can go on any static host for free. The explainers run on real time with a fallback timer so they
                never drift from the narration.
              </>
            ),
          },
        ],
        chips: ["HTML", "CSS", "JavaScript", "localStorage", "No build step"],
        note: "Working title Project Articulation. Repo is private until the first chapters are polished.",
      },
      {
        id: "whatnow",
        title: "WhatNow",
        logo: "/projects/whatnow.png",
        accent: "var(--moss)",
        tagline:
          "Free, honest exam and career guidance for Indian students in English and Hindi: a Next.js site backed by a multi-channel content pipeline.",
        status: "live",
        stage: 2,
        now: "Back in motion: a teammate shipped a redesigned site on 2 Dec.",
        touched: "Dec 2026",
        fields: [
          {
            k: "My role",
            body: (
              <>
                Founder and part of the dev team: I build site features and run the content/ops system behind it
                (Discord, Sheets/Docs, and a pipeline where every piece has one owner and one status).
              </>
            ),
          },
          {
            k: "The vision",
            body: (
              <>
                No coaching kickbacks or paywall, scaling across web, YouTube, Instagram and Discord.
              </>
            ),
          },
        ],
        chips: ["Next.js", "Vercel"],
        links: [
          { label: "Live site ↗", href: "https://whatnowindia.vercel.app/", primary: true },
          { label: "GitHub ↗", href: "https://github.com/VasuCoded/WhatNow_Website" },
        ],
      },
    ],
  },
  {
    id: "infra",
    title: "self-hosting",
    topic: "free machines, kept running properly",
    projects: [
      {
        id: "host",
        title: "The bot host, and #labs",
        icon: <ServerIcon />,
        accent: "#2E6FC0",
        tagline:
          "Two free Oracle Cloud VMs: one runs every bot I have, the other watches it and everything else, and feeds the #labs page live.",
        status: "live",
        stage: 3,
        live: true,
        now: "A second VM has watched everything since 2 Dec. A script is still asking Oracle for a bigger free Arm machine.",
        touched: "Dec 2026",
        fields: [
          {
            k: "One home for every bot",
            body: (
              <>
                Each bot gets its own systemd service, Linux user, secrets file, memory cap and logs, and can write
                only to its own data folder. A push to GitHub runs the tests, then deploys over SSH with a key that can
                only run that one bot&apos;s deploy script.
              </>
            ),
          },
          {
            k: "The watcher",
            body: (
              <>
                The second VM checks the bots, the Minecraft server and its panel every two minutes and DMs me when
                something stays down. It only ever sees counts, never message text. This site reads it through a key
                that can do exactly one thing: print one already-cleaned file. The host key is pinned, so nothing else
                can pretend to be it.
              </>
            ),
          },
          {
            k: "The hunt",
            body: (
              <>
                Oracle&apos;s free Arm VMs (4 cores, 24 GB) are almost never in stock in my region. A timer asks for one
                every few minutes and messages me the moment it works. It already won a second micro VM that way.
              </>
            ),
          },
        ],
        chips: ["Oracle Cloud", "Ubuntu", "systemd", "SSH forced commands", "Python", "SQLite", "GitHub Actions"],
        links: [{ label: "Open #labs →", href: "/labs", primary: true }],
      },
      {
        id: "veekh",
        title: "Veekh",
        icon: <LensIcon />,
        accent: "#3E6B5A",
        tagline:
          "Self-hosted semantic image search: describe a photo in plain words and find it in your own library, with nothing sent to someone else's API.",
        status: "research",
        stage: 0,
        now: "Planning, and learning the distributed-systems groundwork it needs first.",
        touched: "Nov 2026",
        fields: [
          {
            k: "The plan",
            body: (
              <>
                CLIP embeddings for the matching and a vector index to search them, browsed like Google Photos. The
                first version stays small: SQLite with a vector extension, the library on the Arm VM once the hunt
                lands it, and my laptop&apos;s GPU doing the tagging as a worker.
              </>
            ),
          },
          {
            k: "Why",
            body: (
              <>
                It&apos;s a real excuse to learn queues, workers and storage properly, on something I&apos;d actually
                use every day.
              </>
            ),
          },
        ],
        chips: ["Python", "CLIP", "sqlite-vec", "FastAPI", "Docker"],
      },
    ],
  },
  {
    id: "experiments",
    title: "experiments",
    topic: "built to find out how something works",
    projects: [
      {
        id: "reveal",
        title: "Hand-Tracked Reveal",
        logo: "/projects/touchdesigner.png",
        accent: "#6B8F55",
        tagline:
          "A real-time TouchDesigner effect: frame a shape with your fingers and it becomes a window that reveals, or makes you vanish.",
        status: "done",
        stage: 2,
        now: "Finished. The next hand-tracking build is in the idea box below.",
        touched: "Aug 2026",
        fields: [
          {
            k: "How it works",
            body: (
              <>
                Live MediaPipe hand landmarks come into TouchDesigner as data, a Python Script SOP draws a polygon
                between four fingertips, that renders to a black-and-white mask, and the mask gets composited over the
                webcam feed, then out to a real video call through Spout and OBS. A double-pinch toggles it.
              </>
            ),
          },
          {
            k: "Why it matters",
            body: (
              <>
                It&apos;s the capture → inference → post-process → output loop, running live at 60fps. That loop is the
                same shape as any real-time vision system: honest reps toward the drone/surveillance goal, not the same
                problem, but the same plumbing.
              </>
            ),
          },
          {
            k: "The bug I'm proud of",
            body: (
              <>
                The invisibility variant kept washing the frozen background over the whole frame instead of just
                inside the shape. Two sessions went into chasing it down the alpha channel, all wrong. Fixed it by hand
                instead: drop alpha entirely, use Multiply with Swap Operation Order on to cut the background to the
                polygon, then Over to lay it on the feed.
              </>
            ),
          },
        ],
        chips: ["TouchDesigner", "MediaPipe", "Python", "Spout → OBS"],
      },
      {
        id: "collab",
        title: "Collab Platform",
        icon: <CollabIcon />,
        accent: "var(--clay)",
        tagline:
          "A real-time team workspace: chat, task boards, shared notes, a live whiteboard, reminders, and peer-to-peer WebRTC voice and video calls in one app.",
        status: "paused",
        stage: 1,
        now: "On hold since July. The early build is still online.",
        touched: "Jul 2026",
        fields: [
          {
            k: "Why I built it",
            body: (
              <>
                With a couple of friends, to learn how real-time collaborative software actually works: the sync, the
                presence, the WebRTC plumbing.
              </>
            ),
          },
          {
            k: "The vision",
            body: <>Replace five open tabs with one workspace for small teams. Even the name isn&apos;t final yet.</>,
          },
        ],
        chips: ["Next.js", "Supabase", "Excalidraw", "WebRTC"],
        links: [
          { label: "Early build ↗", href: "https://collabproject-vasu.vercel.app/", primary: true },
          { label: "GitHub ↗", href: "https://github.com/VasuCoded/Project-Collab-Platform" },
        ],
      },
    ],
  },
];

export const IDEAS: { name: string; text: string; chips: string[] }[] = [
  {
    name: "AC circuit visualizer",
    text: "Another TouchDesigner hand-tracking build: a gesture-controlled AC circuit visualizer that you open by pinching the air.",
    chips: ["TouchDesigner", "hand tracking"],
  },
];

export const STACK = [
  "JavaScript", "TypeScript", "Python", "HTML", "CSS",
  "Next.js", "React", "Tailwind", "Node.js", "discord.js",
  "Supabase", "Postgres", "SQLite", "FastAPI", "Docker", "Redis",
  "Vercel", "Oracle Cloud", "Nginx", "systemd", "GitHub Actions", "Git", "Arch Linux",
];
