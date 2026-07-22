import { Download } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../components/ui/primitives'
import { toCsv } from '../lib/csv'
import { platformLabel, useStore } from '../lib/store'
import { gbp, offPlatformTotal, pct } from '../lib/utils'

/** Monday of an ISO week id ("2026-W30") as YYYY-MM-DD. */
function weekMonday(weekId: string): string {
  const [y, w] = weekId.split('-W').map(Number)
  const jan4 = new Date(Date.UTC(y, 0, 4))
  const monW1 = new Date(jan4)
  monW1.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() || 7) - 1))
  monW1.setUTCDate(monW1.getUTCDate() + (w - 1) * 7)
  return monW1.toISOString().slice(0, 10)
}

export default function Finance() {
  const { config, weeks } = useStore()
  if (!config || !weeks.length) return <div className="text-muted">Loading…</div>

  const ty = config.tax_year
  const inTaxYear = weeks.filter((w) => {
    const mon = weekMonday(w.week)
    return mon >= ty.start && mon <= ty.end
  })

  // Turnover = gross platform income + every off-platform payment (incl. -direct)
  const platformTotals = config.platforms.map((id) => {
    const gross = inTaxYear.reduce((s, w) => s + (w.platforms[id]?.gross ?? 0), 0)
    const net = inTaxYear.reduce((s, w) => s + (w.platforms[id]?.net ?? 0), 0)
    return { id, gross, net }
  })
  const offTotal = inTaxYear.reduce((s, w) => s + offPlatformTotal(w), 0)
  const turnover = platformTotals.reduce((s, p) => s + p.gross, 0) + offTotal
  const netTotal = platformTotals.reduce((s, p) => s + p.net, 0) + offTotal

  function exportCsv() {
    const rows: Record<string, any>[] = []
    for (const w of weeks) {
      for (const [id, p] of Object.entries(w.platforms)) {
        rows.push({
          week: w.week, type: 'platform', platform: id, entry_type: p.entry_type,
          gross_gbp: p.gross, net_gbp: p.net, date: '', item: '', buyer_alias: '', method: '', source_platform: '', notes: '',
        })
      }
      for (const e of w.off_platform ?? []) {
        rows.push({
          week: w.week, type: 'off_platform', platform: '', entry_type: 'manual',
          gross_gbp: e.amount_gbp, net_gbp: e.amount_gbp, date: e.date, item: e.item,
          buyer_alias: e.buyer_alias, method: e.method, source_platform: e.source_platform, notes: e.notes,
        })
      }
    }
    const blob = new Blob([toCsv(rows)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `je-income-records-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const vatShare = turnover / ty.vat_threshold_gbp

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="h-display text-3xl font-bold">Finance</h1>
          <p className="mt-1 text-sm text-muted">Tax year {ty.label} ({ty.start} → {ty.end}) · {inTaxYear.length} weeks recorded</p>
        </div>
        <Button onClick={exportCsv}>
          <Download size={14} /> Export records CSV
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-4" title="Tax-year turnover" subtitle="all platforms gross + all off-platform">
          <div className="h-display text-4xl font-bold tabular-nums">{gbp(turnover, 0)}</div>
          <p className="mt-2 text-xs text-muted">Net received (after platform cuts): <span className="tabular-nums text-cream">{gbp(netTotal, 0)}</span></p>
          <p className="mt-1 text-xs text-muted">Off-platform portion: <span className="tabular-nums text-amber">{gbp(offTotal, 0)}</span> — every Revolut payment counts as turnover.</p>
        </Card>

        <Card className="col-span-8" title="HMRC thresholds">
          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between text-sm">
                <span className="text-cream/90">£1,000 trading allowance</span>
                <span className="text-xs text-muted">
                  {turnover >= ty.trading_allowance_gbp
                    ? <Badge tone="crimson">crossed — Self Assessment registration required</Badge>
                    : `${gbp(turnover, 0)} of ${gbp(ty.trading_allowance_gbp, 0)}`}
                </span>
              </div>
              <Progress value={turnover} max={ty.trading_allowance_gbp} tone={turnover >= ty.trading_allowance_gbp ? 'crimson' : 'success'} />
            </div>
            <div>
              <div className="mb-1.5 flex items-baseline justify-between text-sm">
                <span className="text-cream/90">£90,000 VAT threshold</span>
                <span className="text-xs text-muted">{gbp(turnover, 0)} · {pct(vatShare, 1)} of threshold</span>
              </div>
              <Progress value={turnover} max={ty.vat_threshold_gbp} tone={vatShare >= 0.8 ? 'red' : vatShare >= 0.6 ? 'amber' : 'success'} />
              <p className="mt-1.5 text-[11px] text-muted">
                VAT registration is triggered by <em>rolling 12-month</em> turnover — this bar is tax-year-to-date as an early proxy. Start computing the true rolling figure monthly once past ~£60k.
              </p>
            </div>
          </div>
        </Card>

        <Card className="col-span-8" title="Income by platform" subtitle={`tax year ${ty.label} to date`}>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr className="border-b border-line"><th className="py-2 pr-3">Platform</th><th className="pr-3 text-right">Gross</th><th className="pr-3 text-right">Net</th></tr>
            </thead>
            <tbody>
              {[...platformTotals].sort((a, b) => b.gross - a.gross).map((p) => (
                <tr key={p.id} className="border-b border-line/40">
                  <td className="py-2 pr-3 text-cream/90">{platformLabel(config, p.id)}</td>
                  <td className="pr-3 text-right tabular-nums">{gbp(p.gross, 2)}</td>
                  <td className="pr-3 text-right tabular-nums text-muted">{gbp(p.net, 2)}</td>
                </tr>
              ))}
              <tr className="border-b border-line/40">
                <td className="py-2 pr-3 text-amber">Off-platform (all sources)</td>
                <td className="pr-3 text-right tabular-nums text-amber">{gbp(offTotal, 2)}</td>
                <td className="pr-3 text-right tabular-nums text-amber">{gbp(offTotal, 2)}</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-cream">Total</td>
                <td className="pr-3 text-right font-semibold tabular-nums">{gbp(turnover, 2)}</td>
                <td className="pr-3 text-right font-semibold tabular-nums">{gbp(netTotal, 2)}</td>
              </tr>
            </tbody>
          </table>
        </Card>

        <Card className="col-span-4" title="MTD readiness">
          <ul className="space-y-2.5 text-xs leading-relaxed text-cream/85">
            <li>• MTD for Income Tax phases in from <strong>April 2026</strong> (self-employment income over £50k, then £30k from 2027), based on the previous return's turnover.</li>
            <li>• This vault + the CSV export is the digital record-keeping habit; pick MTD-compatible filing software with the accountant before the first mandated quarter.</li>
            <li>• Key dates: register for Self Assessment by <strong>5 Oct 2027</strong> (for 2026–27); return + payment by <strong>31 Jan 2028</strong>.</li>
          </ul>
          <p className="mt-4 rounded-xl border border-amber/40 bg-amber/10 p-2.5 text-[11px] text-amber">
            Organised records, not professional advice — confirm thresholds and timing with a qualified accountant.
          </p>
        </Card>
      </div>
    </div>
  )
}
