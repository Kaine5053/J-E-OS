---
type: playbook
platform: clips4sale
archetype: clip-store
last_reviewed: 2026-07-13
---

# Clips4Sale Playbook

## Rules & ToS notes
- Studio model: clips reviewed against C4S content rules before listing; keep a private checklist of prohibited themes and check every clip title/description against it.
- 2257-style records kept locally, outside this vault.

## Field limits
- Descriptions are long-form — config caps at 5,000 words (`clips4sale_description_words`) as a sanity limit, not a platform one.
- Titles: front-load the search terms; the app counter warns at 80 chars.

## What works here
- **Category focus** beats scatter — rank within a few categories rather than existing in many.
- Consistent clip description template (see account note) + tracking tags (`JE-C4S-{YYYY}{WW}-{n}`) so CSV sales map back to shoots.
- Weekly release rhythm; the store front page rewards recency.

## CSV import
Weekly sales export → `vault/data/imports/` → drag onto the app's Clips4Sale page. Marks the week `entry_type: import`.

## Cross-links
[[../../03-Areas/Accounts/Clips4Sale|Clips4Sale account]]
