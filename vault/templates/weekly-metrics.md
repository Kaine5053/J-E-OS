---
type: template
template_for: weekly-metrics
---

# Weekly metrics — {{week}} (e.g. 2026-W31)

> Fill this in on Monday for the six manual platforms (Chaturbate and Clips4Sale come from CSV imports).
> Then either type the numbers into the app (Accounts → platform → "This week"), or copy them into
> `data/metrics/metrics-{{week}}.json` following the schema below.

## Per platform (repeat for each)

- Platform:
- Gross (£):
- Net (£, after platform cut):
- Subs total / new / lost:
- New follows:
- PPV sales (count):
- Customs (count):
- Messages revenue (£):
- Funnel: discovery → follows → subscribes → first PPV → repeat buyer (counts):

## Off-platform payments this week

| Date | £ | Method | Item (custom/worn/tip/other) | Buyer alias | Source platform | Notes |
|---|---|---|---|---|---|---|
|  |  | revolut |  |  |  |  |

> `source_platform` is where the buyer relationship lives (fansly, chaturbate, …).
> Use `reddit-direct` / `x-direct` etc. for buyers who never came through a paid platform —
> those are excluded from platform off-platform ratios.

## JSON schema reference

```json
{
  "week": "2026-W31",
  "platforms": {
    "fansly": {
      "entry_type": "manual",
      "gross": 0, "net": 0,
      "subs_total": 0, "subs_new": 0, "subs_lost": 0,
      "follows_new": 0, "ppv_sales": 0, "customs": 0,
      "messages_revenue": 0,
      "funnel": {"discovery": 0, "follows": 0, "subscribes": 0, "first_ppv": 0, "repeat": 0}
    }
  },
  "off_platform": [
    {"date": "", "amount_gbp": 0, "method": "revolut",
     "item": "custom", "buyer_alias": "", "source_platform": "fansly", "notes": ""}
  ]
}
```
