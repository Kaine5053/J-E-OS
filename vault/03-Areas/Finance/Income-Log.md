---
type: income-log
last_updated: 2026-07-20
---

# Income Log

**The weekly metrics JSONs are the ledger.** This note documents how income is recorded so the records stay audit-ready.

## What counts, where it's recorded

| Income | Recorded in | Notes |
|---|---|---|
| Platform payouts (all 8) | `data/metrics/metrics-YYYY-WW.json` → `platforms.*.gross/net` | Gross = before platform cut; net = what reaches us |
| Off-platform (Revolut etc.) | same file → `off_platform[]` | Every single one, with buyer alias + source platform |
| Worn-item postage recharges | off_platform entry, `item: other`, note "postage" | Still turnover |

## Rules

- **Everything is logged, including off-platform.** The off-platform ratio gauge only works — and the tax records only hold up — if Revolut payments are recorded the week they land.
- Buyer identities: **aliases only** in this vault. Bank/Revolut statements remain the primary evidence trail and stay outside the vault.
- Income is recognised in the week received (cash basis).
- Expenses are tracked outside this vault for now (accountant's spreadsheet); revisit at MTD onboarding.

## Exports

The app's Finance page has **Export CSV** — one row per platform-week plus one per off-platform entry, for handing to an accountant.
