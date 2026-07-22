---
type: dashboard
last_updated: 2026-07-22
---

# 🏠 J&E OS — Dashboard

Welcome home. This vault is the single source of truth for the whole business. The web app at `http://localhost:5173` reads everything below — edit here or there, it's the same data.

## Quick links

### Operations
- [[02-Projects/Fansly-Launch-Push|Active project: Fansly launch push]]
- [[03-Areas/Marketing/Marketing-Home|Marketing team home]]
- [[03-Areas/Content/Content-Home|Content team home]]
- [[03-Areas/Finance/Finance-Home|Finance home]]

### Accounts (single source of truth for every profile)
- [[03-Areas/Accounts/Fansly|Fansly]] · [[03-Areas/Accounts/Clips4Sale|Clips4Sale]] · [[03-Areas/Accounts/Chaturbate|Chaturbate]] · [[03-Areas/Accounts/AllThingsWorn|AllThingsWorn]]
- [[03-Areas/Accounts/FeetFinder|FeetFinder]] · [[03-Areas/Accounts/FetishFinder|FetishFinder]] · [[03-Areas/Accounts/RevealMe|RevealMe]] · [[03-Areas/Accounts/AdultWork|AdultWork]]

### Reference
- [[04-Resources/Brand-Bible|Brand Bible — the Jordan & Ellie voice]]
- [[04-Resources/Platform-Playbooks/Fansly-Playbook|Platform playbooks]]
- Templates: [[templates/weekly-metrics|weekly metrics]] · [[templates/fan-crm|fan CRM]] · [[templates/shoot-plan|shoot plan]] · [[templates/trend-log|trend log]]

---

## 📅 The Weekly Ritual (~15 minutes, every Monday)

- [ ] **1. CSV drops** — export the Chaturbate tip history and Clips4Sale sales CSVs, drop them into `data/imports/`, then drag them onto the matching platform page in the app.
- [ ] **2. Manual metrics** — fill the [[templates/weekly-metrics|weekly-metrics template]] numbers for the other six platforms (or type them straight into the app).
- [ ] **3. Off-platform log** — log every Revolut / off-platform payment for the week (date, amount, buyer alias, which platform the buyer came from).
- [ ] **4. Run the analytics agent** — in Claude Code: *"run the analytics agent on this week"*. It recomputes funnels, churn and off-platform share, and refreshes the alerts feed.
- [ ] **5. Read the three briefings** — Marketing Strategist, Trends Analyst, and Retention CRM notes land in their team folders.
- [ ] **6. Pick three actions** — choose this week's three actions from the briefings; they show on the app Overview page.

---

## House rules (short version — full version in the root CLAUDE.md)

1. **Stage names only.** Jordan & Ellie. No legal names, no home location, anywhere. Buyers are aliases only.
2. **Agents coach, they don't write explicit content.**
3. **Numbers are manual or CSV-import — never scraped.** Every metric shows where it came from and when.
4. **Local-first.** Nothing leaves this machine.
