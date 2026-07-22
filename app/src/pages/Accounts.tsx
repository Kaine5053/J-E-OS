import { Link } from 'react-router-dom'
import { Card } from '../components/ui/primitives'
import { Delta, FreshnessChip } from '../components/bits'
import { platformLabel, useStore } from '../lib/store'
import { gbp, offForPlatform } from '../lib/utils'

export default function Accounts() {
  const { config, latest, prev } = useStore()
  if (!latest || !config) return <div className="text-muted">No metrics yet.</div>

  const ranked = config.platforms
    .map((id) => ({
      id,
      metrics: latest.platforms[id],
      off: offForPlatform(latest, id),
    }))
    .sort((a, b) => (b.metrics?.net ?? 0) + b.off - ((a.metrics?.net ?? 0) + a.off))

  const max = Math.max(...ranked.map((r) => (r.metrics?.net ?? 0) + r.off), 1)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="h-display text-3xl font-bold">Accounts &amp; Analytics</h1>
        <p className="mt-1 text-sm text-muted">All eight platforms, ranked by this week's attributed revenue (net + off-platform)</p>
      </div>

      <Card title={`Week ${latest.week}`}>
        <div className="space-y-2.5">
          {ranked.map(({ id, metrics, off }, i) => {
            const total = (metrics?.net ?? 0) + off
            return (
              <Link
                key={id}
                to={`/accounts/${id}`}
                className="flex items-center gap-4 rounded-xl border border-line bg-ink/40 px-4 py-3 transition-colors hover:border-rosegold/50"
              >
                <span className="h-display w-6 text-lg font-bold text-muted">{i + 1}</span>
                <span className="w-36 text-sm font-medium text-cream">{platformLabel(config, id)}</span>
                <div className="h-4 flex-1 overflow-hidden rounded-full bg-ink/70">
                  {/* single-hue magnitude bar; off-platform slice in amber with a 2px gap */}
                  <div className="flex h-full" style={{ width: `${(total / max) * 100}%` }}>
                    <div className="h-full rounded-l-full bg-[#C24358]" style={{ width: `${total ? ((metrics?.net ?? 0) / total) * 100 : 0}%` }} />
                    {off > 0 && <div className="ml-0.5 h-full rounded-r-full bg-[#C28432]" style={{ flex: 1 }} />}
                  </div>
                </div>
                <span className="w-24 text-right text-sm font-semibold tabular-nums">{gbp(total, 0)}</span>
                <span className="w-32 text-right"><Delta current={total} prev={prev ? (prev.platforms[id]?.net ?? 0) + offForPlatform(prev, id) : undefined} money /></span>
                <span className="w-32 text-right"><FreshnessChip entryType={metrics?.entry_type} date={metrics?.updated} /></span>
              </Link>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] text-muted">
          <span className="mr-3 inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#C24358]" /> on-platform net</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#C28432]" /> off-platform (attributed, excludes -direct)</span>
        </p>
      </Card>
    </div>
  )
}
