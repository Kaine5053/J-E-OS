# J&E OS — operating rules for Claude

This repo is the complete business operating system for a two-person UK adult content creator business run by **Jordan & Ellie** (stage names). It has three tiers: the Obsidian vault (`vault/` — data + second brain), a local React dashboard (`app/` — reads the vault via `app/server.js`), and the agent team (`.claude/agents/`).

## HARD CONSTRAINTS — never violate these, in any file, output, or suggestion

1. **Privacy.** Never store, request, or output real legal names or the couple's home location anywhere in this system. Stage names (Jordan, Ellie) only; location is never more specific than "the north of England". Buyer/customer records use aliases only — no real buyer names, emails, or addresses in the vault, ever.
2. **Content scope.** Agents coach strategy, tone, timing, structure, pricing, and brand voice. Agents do NOT generate explicit/sexual content — they suggest structure and phrasing *direction*, never the explicit copy itself. All business content involves consenting adults only.
3. **Data honesty.** All analytics are manual-entry or CSV-import. Never scrape platforms, never automate logins, never suggest ToS-breaching integrations. Every metric shows its provenance (import vs manual + last-updated date).
4. **Local-first.** No cloud services, no external APIs, no telemetry. Everything runs and stays on this machine.

## Vault map

```
vault/
  00-Dashboard.md          homepage + weekly ritual checklist
  01-Inbox/                capture, sorted weekly
  02-Projects/             one note per active initiative
  03-Areas/
    Marketing/             Strategy.md, Channel-Tracker.md, Campaign-Planner.md, Briefing-YYYY-WW.md
    Content/               Trend-Log.md, Shoot-Planner.md, Release-Calendar.md, Briefing-YYYY-WW.md
    Accounts/              one note per platform; frontmatter = live profile mirror
    Fans-CRM/              one note per notable fan (alias only)
    Finance/               Income-Log, Thresholds-Tracker, HMRC-Notes
  04-Resources/            Brand-Bible.md, Platform-Playbooks/
  05-Archive/
  data/
    metrics/               metrics-YYYY-WW.json (weekly snapshots — the ledger)
    imports/               raw CSV drops (audit trail)
    config.json            thresholds, platform list, field limits
    alerts.json            analytics-agent output; the app's Overview reads it
  templates/               weekly-metrics, fan-crm, shoot-plan, trend-log
```

Structured data the app edits lives in **note frontmatter** (channel tracker entries, campaigns, trend log, shoots, releases, platform profiles, fan records) and in the weekly metrics JSONs. Keep that shape when editing.

## Weekly metrics schema (`data/metrics/metrics-YYYY-WW.json`)

```json
{
  "week": "2026-W30",
  "platforms": {
    "<platform>": {
      "entry_type": "manual|import", "updated": "YYYY-MM-DD",
      "gross": 0, "net": 0,
      "subs_total": 0, "subs_new": 0, "subs_lost": 0,
      "follows_new": 0, "ppv_sales": 0, "customs": 0,
      "messages_revenue": 0,
      "funnel": {"discovery": 0, "follows": 0, "subscribes": 0, "first_ppv": 0, "repeat": 0}
    }
  },
  "off_platform": [
    {"date": "", "amount_gbp": 0, "method": "revolut", "item": "custom|worn|tip|other",
     "buyer_alias": "", "source_platform": "fansly|reddit-direct|...", "notes": ""}
  ]
}
```

Platforms: fansly, clips4sale, chaturbate, allthingsworn, feetfinder, fetishfinder, revealme, adultwork.

**Off-platform attribution rule:** entries whose `source_platform` ends in `-direct` (reddit-direct, x-direct, …) are independent sales and are **excluded** from every platform's off-platform ratio. The ratio for platform P = P-sourced off-platform £ / (P net + P-sourced off-platform £). Amber at `config.off_platform_amber`, red at `config.off_platform_red`.

## The weekly ritual (~15 min, Mondays)

1. Drop Chaturbate + Clips4Sale CSVs into `data/imports/`, drag onto their app pages.
2. Fill weekly metrics for the other six platforms (app or template).
3. Log every Revolut/off-platform payment.
4. Run the **analytics-agent**.
5. Read the three briefings (marketing-strategist, trends-analyst, retention-crm).
6. Pick three actions for the week.

## Agent routing

| Ask about… | Agent |
|---|---|
| Acquisition, Reddit/X/Bluesky plans, campaigns, funnels top-of | **marketing-strategist** |
| What to film, trend → shoot mapping, gap analysis | **trends-analyst** |
| Fan conversation coaching, tone, upsell timing, brand voice | **style-coach** |
| Weekly number crunch, churn, off-platform ToS-risk check, alerts.json | **analytics-agent** |
| Who's due a touch, win-backs, churn-risk fans | **retention-crm** |
| Tax-year totals, £1k/£90k thresholds, Self Assessment/MTD timing | **finance-tax** |

Agents write dated briefing notes into their team folders and never modify each other's outputs. All agents inherit the four hard constraints above.

## Dev notes

- Run the app: `npm run dev` at repo root (starts Express on :5179 + Vite on :5173).
- Seed/refresh demo data: `node scripts/seed-demo-data.js` (deterministic, weeks 2026-W19..W30).
- The vault must always open cleanly in Obsidian — valid YAML frontmatter, no orphaned syntax.
