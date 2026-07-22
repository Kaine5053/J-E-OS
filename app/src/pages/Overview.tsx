import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react'
import { Badge, Card } from '../components/ui/primitives'
import { Delta, FreshnessChip } from '../components/bits'
import { ChartLegend, CHART_COLORS, FunnelChart, RevenueStackChart } from '../components/charts'
import { platformLabel, useStore } from '../lib/store'
import { gbp, offPlatformTotal, onPlatformTotal } from '../lib/utils'
import type { Funnel } from '../lib/types'

const RITUAL = [
  'Drop Chaturbate + Clips4Sale CSVs',
  'Fill weekly metrics (six manual platforms)',
  'Log Revolut / off-platform payments',
  'Run the analytics agent',
  'Read the three team briefings',
  'Pick this week’s three actions',
]

function RitualChecklist({ week }: { week: string }) {
  const storageKey = `ritual-${week}`
  const [done, setDone] = useState<boolean[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]')
    } catch {
      return []
    }
  })
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(done))
  }, [done, storageKey])
  const count = done.filter(Boolean).length
  return (
    <Card title="Weekly ritual" subtitle={`${count}/${RITUAL.length} done · ~15 minutes · ${week}`}>
      <ul className="space-y-2">
        {RITUAL.map((step, i) => (
          <li key={i}>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={!!done[i]}
                onChange={(e) => {
                  const next = [...done]
                  next[i] = e.target.checked
                  setDone(next)
                }}
                className="h-4 w-4 accent-[#8E2A3C]"
              />
              <span className={done[i] ? 'text-muted line-through' : 'text-cream/90'}>{step}</span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function Overview() {
  const { config, weeks, alerts, latest, prev } = useStore()
  if (!latest) return <div className="text-muted">No metrics yet — run the seed script or fill your first week.</div>

  const on = onPlatformTotal(latest)
  const off = offPlatformTotal(latest)
  const onPrev = onPlatformTotal(prev)
  const offPrev = offPlatformTotal(prev)
  const series = weeks.slice(-12).map((w) => ({
    week: w.week,
    on: Math.round(onPlatformTotal(w) * 100) / 100,
    off: Math.round(offPlatformTotal(w) * 100) / 100,
  }))

  // funnel summary = sum across platforms for the latest week
  const funnel = Object.values(latest.platforms).reduce<Funnel>(
    (acc, p) => {
      for (const k of Object.keys(acc) as (keyof Funnel)[]) acc[k] += p.funnel?.[k] ?? 0
      return acc
    },
    { discovery: 0, follows: 0, subscribes: 0, first_ppv: 0, repeat: 0 }
  )

  const ranked = Object.entries(latest.platforms).sort((a, b) => b[1].net - a[1].net)

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="h-display text-3xl font-bold">Overview</h1>
          <p className="mt-1 text-sm text-muted">Week {latest.week} · everything below reads straight from the vault</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5">
        {/* Revenue headline */}
        <Card className="col-span-4" title="Revenue this week">
          <div className="h-display text-4xl font-bold tabular-nums">{gbp(on + off, 0)}</div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: CHART_COLORS.crimson }} /> On-platform (net)
              </span>
              <span className="tabular-nums">{gbp(on, 2)} <Delta current={on} prev={prev ? onPrev : undefined} money /></span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: CHART_COLORS.amber }} /> Off-platform
              </span>
              <span className="tabular-nums">{gbp(off, 2)} <Delta current={off} prev={prev ? offPrev : undefined} money /></span>
            </div>
          </div>
        </Card>

        {/* Sparkline */}
        <Card
          className="col-span-8"
          title="Last 12 weeks"
          actions={<ChartLegend items={[{ label: 'On-platform (net)', color: CHART_COLORS.crimson }, { label: 'Off-platform', color: CHART_COLORS.amber }]} />}
        >
          <RevenueStackChart data={series} />
        </Card>

        {/* Platform KPI tiles */}
        <Card className="col-span-8" title="Platforms" subtitle="net revenue this week, vs last week">
          <div className="grid grid-cols-4 gap-3">
            {ranked.map(([id, p]) => (
              <Link key={id} to={`/accounts/${id}`} className="rounded-xl border border-line bg-ink/40 p-3 transition-colors hover:border-rosegold/50">
                <div className="text-xs text-muted">{platformLabel(config, id)}</div>
                <div className="mt-1 text-lg font-semibold tabular-nums">{gbp(p.net, 0)}</div>
                <div className="mt-1"><Delta current={p.net} prev={prev?.platforms?.[id]?.net} money /></div>
                <div className="mt-2"><FreshnessChip entryType={p.entry_type} date={p.updated} /></div>
              </Link>
            ))}
          </div>
        </Card>

        {/* Alerts */}
        <Card className="col-span-4" title="Active alerts" subtitle={alerts ? `analytics-agent · ${alerts.generated}` : 'run the analytics agent'}>
          {!alerts?.alerts?.length && <p className="text-sm text-muted">No alerts on file.</p>}
          <ul className="space-y-3">
            {alerts?.alerts?.map((a, i) => (
              <li key={i} className="flex gap-2.5 text-xs leading-relaxed">
                {a.level === 'red' ? (
                  <ShieldAlert size={15} className="mt-0.5 shrink-0 text-crimson-bright" />
                ) : a.level === 'amber' ? (
                  <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber" />
                ) : (
                  <Info size={15} className="mt-0.5 shrink-0 text-muted" />
                )}
                <span className="text-cream/85">
                  {a.platform && <Badge tone={a.level === 'red' ? 'red' : a.level === 'amber' ? 'amber' : 'neutral'} className="mr-1.5">{platformLabel(config, a.platform)}</Badge>}
                  {a.message}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Funnel */}
        <Card className="col-span-4" title="Funnel, all platforms" subtitle={`week ${latest.week}`}>
          <FunnelChart funnel={funnel} />
        </Card>

        {/* Actions from agents */}
        <Card className="col-span-4" title="This week's actions" subtitle="fed from the latest agent briefings">
          {!alerts?.actions?.length && <p className="text-sm text-muted">Run the analytics agent to refresh.</p>}
          <ol className="list-inside space-y-2.5 text-sm text-cream/90">
            {alerts?.actions?.map((a, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="h-display shrink-0 text-lg font-bold text-crimson-bright">{i + 1}</span>
                <span className="pt-0.5">{a}</span>
              </li>
            ))}
          </ol>
        </Card>

        <div className="col-span-4">
          <RitualChecklist week={latest.week} />
        </div>
      </div>
    </div>
  )
}
