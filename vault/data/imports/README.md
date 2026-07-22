# CSV imports

Drop weekly platform exports here, then drag the file onto the matching platform page in the app (Accounts → Chaturbate / Clips4Sale). The importer aggregates the rows into that week's `data/metrics/metrics-YYYY-WW.json` and marks the platform `entry_type: "import"`.

Expected shapes (header row required):

- **Chaturbate token history** — columns: `Date,User,Type,Tokens,Note` (tokens converted to £ using `config.json → chaturbate_token_gbp`).
- **Clips4Sale sales** — columns: `Date,Clip Title,Price,Earnings,Tracking Tag`.

The two `sample-*.csv` files in this folder are fake demo exports matching those shapes — try them.

Raw CSVs stay here as the audit trail. Buyer usernames inside CSVs are platform handles (aliases), never real names — that's all we ever store.
