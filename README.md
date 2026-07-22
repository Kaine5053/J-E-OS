# J&E OS

A local-first business operating system for Jordan & Ellie — a two-person UK adult content creator business. Three tiers, one source of truth:

1. **`vault/`** — an Obsidian vault (PARA + operational folders). All data lives here: platform profiles in note frontmatter, weekly metrics as JSON, fans CRM, finance notes, brand bible.
2. **`app/`** — a React dashboard ("boutique-intimate dark glass") that reads and writes the vault through a tiny local Express server. No cloud, no external calls, no telemetry.
3. **`.claude/agents/`** — a six-agent Claude Code team that coaches strategy and crunches the numbers, governed by the hard constraints in `CLAUDE.md`.

> **House rules (short version):** stage names and buyer aliases only, never real identities or location · agents coach, they never write explicit content · all numbers are manual-entry or CSV-import, never scraped · everything stays on this machine. Full version: `CLAUDE.md`.

## First run

```bash
npm install        # installs app dependencies too
npm run dev        # Express vault server on :5179 + app on http://localhost:5173
```

Then:

- Open **`vault/`** as a vault in Obsidian (File → Open folder as vault). Start at `00-Dashboard.md`.
- Open **http://localhost:5173** — every page renders with the seeded demo data (12 fake-but-plausible weeks, 2026-W19..W30). `Ctrl/Cmd+K` opens the command palette.
- Demo data can be regenerated any time with `npm run seed`; delete the `vault/data/metrics/metrics-2026-W*.json` files when you're ready to start entering real weeks. Two sample CSVs in `vault/data/imports/` demonstrate the importers.

## The weekly ritual (~15 minutes, Mondays)

1. Export the **Chaturbate** tip CSV and **Clips4Sale** sales CSV, drop them in `vault/data/imports/`, then drag each onto its platform page in the app (Accounts → platform). They aggregate into the week's JSON marked `entry_type: import`.
2. Fill in the week's numbers for the other six platforms — on each platform page ("This week's numbers"), or by hand from `vault/templates/weekly-metrics.md`.
3. Log every Revolut / off-platform payment (platform page → "Log an off-platform payment"). Buyer **aliases only**. Sales from buyers who never came through a platform use a `-direct` source and are excluded from ToS-risk ratios.
4. Run the analytics agent (see below) — it refreshes `vault/data/alerts.json`, which feeds the Overview page's alerts and actions.
5. Read the three briefings (Marketing, Content, Fans-CRM folders).
6. Tick off the ritual checklist on the Overview page and pick the week's three actions.

## The agent team

Run `claude` in this directory; the agents are auto-discovered from `.claude/agents/`. Invoke them naturally or by name:

| Say something like | Agent |
|---|---|
| "marketing strategist: plan this week" | **marketing-strategist** — reads the channel tracker + funnels, writes a weekly briefing with proposed Reddit/X/Bluesky actions |
| "trends analyst: what should we film this weekend?" | **trends-analyst** — turns *your* trend-log entries into a prioritised shoot plan (never browses platforms itself) |
| "style coach: here's a conversation…" (identities removed) | **style-coach** — coaches tone, openers, upsell timing; structure only, never explicit copy |
| "run the analytics agent" | **analytics-agent** — recomputes funnels/churn, runs the off-platform ToS-risk check, writes `alerts.json` |
| "who's due a touch this week?" | **retention-crm** — touch list, churn signals, win-backs (max 3 touches then archive) |
| "finance tax: where are we against the thresholds?" | **finance-tax** — tax-year totals, £1,000/£90,000 tracking, filing reminders (not a substitute for an accountant) |

## Layout

```
CLAUDE.md                  hard constraints + vault map + schema + routing (read by all agents)
vault/                     the Obsidian vault — see 00-Dashboard.md
  data/config.json         thresholds (off-platform amber/red), platform list, field limits
  data/metrics/            weekly JSON ledger
  data/alerts.json         analytics-agent output → app Overview
app/                       Vite + React + TS + Tailwind dashboard
  server.js                localhost-only Express bridge to the vault
scripts/seed-demo-data.js  deterministic demo-data generator
```

Character counters in the Profile Mirror forms use `vault/data/config.json → field_limits` — most platforms don't document exact limits, so correct the config as you learn the real ones.
