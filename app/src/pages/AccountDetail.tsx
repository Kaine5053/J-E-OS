import { useMemo, useState, type DragEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, UploadCloud } from 'lucide-react'
import { Badge, Button, Card, Field, Input, Select } from '../components/ui/primitives'
import { Delta, FreshnessChip } from '../components/bits'
import { CountLineChart, FunnelChart, MoneyLineChart } from '../components/charts'
import { ProfileMirror } from '../components/ProfileMirror'
import { api } from '../lib/api'
import { parseCsv } from '../lib/csv'
import { platformLabel, useStore } from '../lib/store'
import {
  emptyPlatformMetrics,
  gbp,
  isoWeekOfDateString,
  offForPlatform,
  offPlatformShare,
  pct,
  round2,
  today,
} from '../lib/utils'
import type { OffPlatformEntry, PlatformMetrics, WeekMetrics } from '../lib/types'

// ---------- off-platform share gauge ----------
function ShareGauge({ share, amber, red }: { share: number; amber: number; red: number }) {
  const state = share >= red ? 'red' : share >= amber ? 'amber' : 'ok'
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="h-display text-3xl font-bold tabular-nums">{pct(share)}</span>
        <Badge tone={state === 'red' ? 'red' : state === 'amber' ? 'amber' : 'success'}>
          {state === 'red' ? 'red — ToS risk' : state === 'amber' ? 'amber — watch it' : 'healthy'}
        </Badge>
      </div>
      <div className="relative mt-3 h-3 w-full overflow-hidden rounded-full border border-line bg-ink/80">
        <div
          className={
            'h-full rounded-full ' +
            (state === 'red' ? 'bg-crimson-bright' : state === 'amber' ? 'bg-amber' : 'bg-success')
          }
          style={{ width: `${Math.min(100, share * 100)}%` }}
        />
        {/* threshold ticks */}
        <div className="absolute top-0 h-full w-px bg-amber/80" style={{ left: `${amber * 100}%` }} />
        <div className="absolute top-0 h-full w-px bg-crimson-bright/80" style={{ left: `${red * 100}%` }} />
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        Share of this platform's attributed revenue taken off-platform this week. Amber at {pct(amber)}, red at {pct(red)}.
        Independent <code>-direct</code> sales are excluded.
        {state === 'red' && (
          <span className="mt-1 block font-medium text-crimson-bright">
            Check buyer provenance — platform ToS risk. Steer repeat orders back on-platform.
          </span>
        )}
      </p>
    </div>
  )
}

// ---------- weekly manual entry ----------
const NUM_FIELDS: { key: keyof PlatformMetrics; label: string }[] = [
  { key: 'gross', label: 'Gross £' },
  { key: 'net', label: 'Net £' },
  { key: 'subs_total', label: 'Subs total' },
  { key: 'subs_new', label: 'Subs new' },
  { key: 'subs_lost', label: 'Subs lost' },
  { key: 'follows_new', label: 'New follows' },
  { key: 'ppv_sales', label: 'PPV sales' },
  { key: 'customs', label: 'Customs' },
  { key: 'messages_revenue', label: 'Messages £' },
]
const FUNNEL_FIELDS = ['discovery', 'follows', 'subscribes', 'first_ppv', 'repeat'] as const

function WeekEntryForm({ platform, week, onSaved }: { platform: string; week: WeekMetrics; onSaved: () => void }) {
  const existing = week.platforms[platform] ?? (emptyPlatformMetrics() as PlatformMetrics)
  const [m, setM] = useState<PlatformMetrics>(structuredClone(existing))
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    const doc = structuredClone(week)
    doc.platforms[platform] = { ...m, entry_type: 'manual', updated: today() }
    await api.saveWeek(week.week, doc)
    setSaving(false)
    onSaved()
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        {NUM_FIELDS.map((f) => (
          <Field key={f.key} label={f.label}>
            <Input
              type="number"
              step="0.01"
              value={m[f.key] as number}
              onChange={(e) => setM({ ...m, [f.key]: Number(e.target.value) })}
            />
          </Field>
        ))}
      </div>
      <div>
        <div className="mb-1 text-xs font-medium text-muted">Funnel counts (discovery → repeat)</div>
        <div className="grid grid-cols-5 gap-2">
          {FUNNEL_FIELDS.map((k) => (
            <Input
              key={k}
              type="number"
              title={k}
              placeholder={k}
              value={m.funnel[k]}
              onChange={(e) => setM({ ...m, funnel: { ...m.funnel, [k]: Number(e.target.value) } })}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <Button variant="primary" size="sm" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : `Save ${week.week} (manual entry)`}
        </Button>
      </div>
    </div>
  )
}

// ---------- CSV importer (Chaturbate / Clips4Sale) ----------
function CsvImporter({ platform, onDone }: { platform: 'chaturbate' | 'clips4sale'; onDone: () => void }) {
  const { config, weeks } = useStore()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  async function handleFile(file: File) {
    setBusy(true)
    setResult(null)
    try {
      const text = await file.text()
      const rows = parseCsv(text)
      if (!rows.length) throw new Error('no data rows found')
      await api.archiveCsv(file.name, text) // audit trail into vault/data/imports

      // group rows by ISO week of their date column
      const byWeek = new Map<string, Record<string, string>[]>()
      for (const row of rows) {
        const wk = isoWeekOfDateString(row['Date'] ?? '')
        if (!wk) continue
        if (!byWeek.has(wk)) byWeek.set(wk, [])
        byWeek.get(wk)!.push(row)
      }
      if (!byWeek.size) throw new Error('no parseable dates in the Date column')

      const summaries: string[] = []
      for (const [wk, wkRows] of byWeek) {
        const existing = weeks.find((w) => w.week === wk)
        const doc: WeekMetrics = existing ? structuredClone(existing) : { week: wk, platforms: {}, off_platform: [] }
        const base = doc.platforms[platform] ?? (emptyPlatformMetrics('import') as PlatformMetrics)

        if (platform === 'chaturbate') {
          const tokens = wkRows.reduce((s, r) => s + (Number(r['Tokens']) || 0), 0)
          const rate = config?.chaturbate_token_gbp ?? 0.04
          base.gross = round2(tokens * rate)
          base.net = round2(tokens * rate)
          summaries.push(`${wk}: ${wkRows.length} tips, ${tokens} tk → ${gbp(base.net, 2)}`)
        } else {
          base.gross = round2(wkRows.reduce((s, r) => s + (Number(r['Price']) || 0), 0))
          base.net = round2(wkRows.reduce((s, r) => s + (Number(r['Earnings']) || 0), 0))
          base.ppv_sales = wkRows.length
          summaries.push(`${wk}: ${wkRows.length} sales → net ${gbp(base.net, 2)}`)
        }
        base.entry_type = 'import'
        base.updated = today()
        doc.platforms[platform] = base
        await api.saveWeek(wk, doc)
      }
      setResult(`Imported: ${summaries.join(' · ')}. Raw CSV archived to vault/data/imports/.`)
      onDone()
    } catch (e: any) {
      setResult(`Import failed: ${e.message ?? e}`)
    } finally {
      setBusy(false)
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={
          'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ' +
          (dragOver ? 'border-rosegold bg-rosegold/5' : 'border-line bg-ink/30')
        }
      >
        <UploadCloud size={22} className="text-rosegold" />
        <p className="text-sm text-cream/85">
          {busy ? 'Importing…' : `Drop the ${platform === 'chaturbate' ? 'tip history' : 'sales'} CSV here`}
        </p>
        <label className="cursor-pointer text-xs text-muted underline decoration-line hover:text-cream">
          or choose a file
          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>
        <p className="text-[10px] text-muted/70">
          {platform === 'chaturbate'
            ? `Columns: Date, User, Type, Tokens, Note · tokens × £${config?.chaturbate_token_gbp ?? 0.04}`
            : 'Columns: Date, Clip Title, Price, Earnings, Tracking Tag'}
        </p>
      </div>
      {result && <p className="mt-2 text-xs text-rosegold">{result}</p>}
    </div>
  )
}

// ---------- page ----------
export default function AccountDetail() {
  const { platform = '' } = useParams()
  const { config, weeks, accounts, latest, prev, refresh } = useStore()

  const note = accounts.find((a) => a.frontmatter.platform === platform)
  const label = platformLabel(config, platform)

  const series = useMemo(
    () =>
      weeks.slice(-12).map((w) => ({
        week: w.week,
        net: w.platforms[platform]?.net ?? 0,
        subsOrOrders:
          w.platforms[platform]?.subs_total ||
          w.platforms[platform]?.ppv_sales ||
          w.platforms[platform]?.follows_new ||
          0,
      })),
    [weeks, platform]
  )

  const [form, setForm] = useState<OffPlatformEntry>({
    date: today(),
    amount_gbp: 0,
    method: 'revolut',
    item: 'custom',
    buyer_alias: '',
    source_platform: platform,
    notes: '',
  })
  const [offMsg, setOffMsg] = useState<string | null>(null)

  if (!config || !latest) return <div className="text-muted">Loading…</div>
  const m = latest.platforms[platform]
  const isImportPlatform = platform === 'chaturbate' || platform === 'clips4sale'
  const countLabel = m?.subs_total ? 'Subscribers' : m?.ppv_sales ? 'Sales / orders' : 'New follows'

  const offEntries = weeks
    .flatMap((w) => (w.off_platform ?? []).map((e) => ({ ...e, week: w.week })))
    .filter((e) => e.source_platform === platform)
    .reverse()

  async function addOffPlatform() {
    const wk = isoWeekOfDateString(form.date)
    if (!wk) {
      setOffMsg('Enter a valid date.')
      return
    }
    if (!form.amount_gbp || !form.buyer_alias) {
      setOffMsg('Amount and buyer alias are required. Aliases only — never real names.')
      return
    }
    await api.addOffPlatform(wk, form)
    setOffMsg(`Logged ${gbp(form.amount_gbp, 2)} into ${wk}.`)
    setForm({ ...form, amount_gbp: 0, buyer_alias: '', notes: '' })
    refresh()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <Link to="/accounts" className="mb-1 inline-flex items-center gap-1 text-xs text-muted hover:text-cream">
            <ArrowLeft size={12} /> all platforms
          </Link>
          <h1 className="h-display text-3xl font-bold">{label}</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            Week {latest.week} · net {gbp(m?.net ?? 0, 2)}{' '}
            <Delta current={m?.net ?? 0} prev={prev?.platforms[platform]?.net} money />
            <FreshnessChip entryType={m?.entry_type} date={m?.updated} />
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-4" title="Net revenue" subtitle="12 weeks">
          <MoneyLineChart data={series} dataKey="net" name="Net £" />
        </Card>
        <Card className="col-span-4" title={countLabel} subtitle="12 weeks">
          <CountLineChart data={series} dataKey="subsOrOrders" name={countLabel} />
        </Card>
        <Card className="col-span-4" title="Funnel" subtitle={`week ${latest.week}`}>
          {m ? <FunnelChart funnel={m.funnel} /> : <p className="text-sm text-muted">No data this week.</p>}
        </Card>

        {/* Off-platform payments */}
        <Card className="col-span-5" title="Off-platform share" subtitle={`week ${latest.week} · off-platform ${gbp(offForPlatform(latest, platform), 2)}`}>
          <ShareGauge
            share={offPlatformShare(latest, platform)}
            amber={config.off_platform_amber}
            red={config.off_platform_red}
          />
        </Card>

        <Card className="col-span-7" title="Log an off-platform payment" subtitle="writes into that date's weekly JSON · aliases only">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Date"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Amount £"><Input type="number" step="0.01" value={form.amount_gbp || ''} onChange={(e) => setForm({ ...form, amount_gbp: Number(e.target.value) })} /></Field>
            <Field label="Method">
              <Select className="w-full" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                <option value="revolut">Revolut</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Item">
              <Select className="w-full" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })}>
                {['custom', 'worn', 'tip', 'other'].map((i) => <option key={i}>{i}</option>)}
              </Select>
            </Field>
            <Field label="Buyer alias"><Input value={form.buyer_alias} placeholder="aliases only" onChange={(e) => setForm({ ...form, buyer_alias: e.target.value })} /></Field>
            <Field label="Source platform">
              <Select className="w-full" value={form.source_platform} onChange={(e) => setForm({ ...form, source_platform: e.target.value })}>
                {config.platforms.map((p) => <option key={p} value={p}>{platformLabel(config, p)}</option>)}
                <option value="reddit-direct">reddit-direct (independent)</option>
                <option value="x-direct">x-direct (independent)</option>
                <option value="bluesky-direct">bluesky-direct (independent)</option>
              </Select>
            </Field>
            <div className="col-span-2">
              <Field label="Notes"><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            </div>
            <div className="flex items-end justify-end">
              <Button variant="primary" size="sm" onClick={addOffPlatform}>Log payment</Button>
            </div>
          </div>
          {offMsg && <p className="mt-2 text-xs text-rosegold">{offMsg}</p>}

          <div className="mt-4 max-h-[200px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-muted">
                <tr className="border-b border-line"><th className="py-1.5 pr-2">Week</th><th className="pr-2">Date</th><th className="pr-2">£</th><th className="pr-2">Item</th><th className="pr-2">Buyer</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {offEntries.map((e, i) => (
                  <tr key={i} className="border-b border-line/40">
                    <td className="py-1.5 pr-2 text-muted">{(e as any).week}</td>
                    <td className="pr-2 text-muted">{e.date}</td>
                    <td className="pr-2 tabular-nums text-cream">{gbp(e.amount_gbp, 2)}</td>
                    <td className="pr-2"><Badge tone="amber">{e.item}</Badge></td>
                    <td className="pr-2 text-cream/85">{e.buyer_alias}</td>
                    <td className="text-muted">{e.notes}</td>
                  </tr>
                ))}
                {!offEntries.length && <tr><td colSpan={6} className="py-3 text-muted">No off-platform payments attributed to {label} yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Weekly entry: CSV import or manual */}
        {isImportPlatform && (
          <Card className="col-span-5" title="CSV import" subtitle="weekly export → aggregated into the metrics JSON, marked as import">
            <CsvImporter platform={platform as 'chaturbate' | 'clips4sale'} onDone={refresh} />
          </Card>
        )}
        <Card
          className={isImportPlatform ? 'col-span-7' : 'col-span-12'}
          title={`This week's numbers (${latest.week})`}
          subtitle={isImportPlatform ? 'CSV import fills revenue; use this to fill the rest (funnel, follows) by hand' : 'manual entry — part of the Monday ritual'}
        >
          <WeekEntryForm platform={platform} week={latest} onSaved={refresh} />
        </Card>

        {/* Profile mirror */}
        {note && (
          <div className="col-span-12">
            <ProfileMirror note={note} config={config} onSaved={refresh} />
          </div>
        )}
      </div>
    </div>
  )
}
