import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge, Button, Card, Field, Input, Select } from '../components/ui/primitives'
import { api } from '../lib/api'
import type { Note } from '../lib/types'
import { platformLabel, useStore } from '../lib/store'
import { gbp, today } from '../lib/utils'

const TIER_TONE: Record<string, 'crimson' | 'neutral' | 'amber'> = {
  whale: 'crimson',
  regular: 'amber',
  lurker: 'neutral',
}

export default function Fans() {
  const { config } = useStore()
  const [fans, setFans] = useState<Note[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [form, setForm] = useState({
    alias: '',
    platform: 'fansly',
    tier: 'regular',
    tone: '',
    cadence: 'weekly',
    last_contact: today(),
    next_touch: '',
  })

  const load = () => api.fans().then(setFans)
  useEffect(() => {
    load()
  }, [])

  async function addFan() {
    setMsg(null)
    try {
      await api.addFan(form)
      setShowAdd(false)
      setForm({ ...form, alias: '', tone: '' })
      load()
    } catch (e: any) {
      setMsg(String(e.message ?? e))
    }
  }

  const sorted = [...fans].sort((a, b) => String(a.frontmatter.next_touch ?? '9').localeCompare(String(b.frontmatter.next_touch ?? '9')))
  const isOverdue = (d?: string) => !!d && d <= today()

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="h-display text-3xl font-bold">Fans CRM</h1>
          <p className="mt-1 text-sm text-muted">
            One note per notable fan in <code>vault/03-Areas/Fans-CRM/</code> · <strong className="text-rosegold">aliases only, never real identities</strong>
          </p>
        </div>
        <Button onClick={() => setShowAdd((s) => !s)}>
          <Plus size={14} /> Quick add
        </Button>
      </div>

      {showAdd && (
        <Card title="New fan note">
          <div className="grid grid-cols-4 gap-3">
            <Field label="Alias (never a real name)"><Input value={form.alias} onChange={(e) => setForm({ ...form, alias: e.target.value })} placeholder="e.g. VelvetCollector" /></Field>
            <Field label="Platform">
              <Select className="w-full" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                {(config?.platforms ?? []).map((p) => <option key={p} value={p}>{platformLabel(config, p)}</option>)}
              </Select>
            </Field>
            <Field label="Tier">
              <Select className="w-full" value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                <option>whale</option><option>regular</option><option>lurker</option>
              </Select>
            </Field>
            <Field label="Cadence">
              <Select className="w-full" value={form.cadence} onChange={(e) => setForm({ ...form, cadence: e.target.value })}>
                <option>weekly</option><option>fortnightly</option><option>monthly</option><option>event-based</option>
              </Select>
            </Field>
            <div className="col-span-2">
              <Field label="Tone notes"><Input value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })} placeholder="how they like to be spoken to" /></Field>
            </div>
            <Field label="Last contact"><Input type="date" value={form.last_contact} onChange={(e) => setForm({ ...form, last_contact: e.target.value })} /></Field>
            <Field label="Next touch"><Input type="date" value={form.next_touch} onChange={(e) => setForm({ ...form, next_touch: e.target.value })} /></Field>
          </div>
          {msg && <p className="mt-2 text-xs text-crimson-bright">{msg}</p>}
          <div className="mt-3 flex justify-end">
            <Button variant="primary" size="sm" onClick={addFan}>Create note in vault</Button>
          </div>
        </Card>
      )}

      <Card title={`${fans.length} notable fans`} subtitle="sorted by next-touch date — overdue first">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr className="border-b border-line">
              <th className="py-2 pr-3">Alias</th><th className="pr-3">Platform</th><th className="pr-3">Tier</th>
              <th className="pr-3">Tone</th><th className="pr-3">Cadence</th><th className="pr-3">Spend</th>
              <th className="pr-3">Last contact</th><th className="pr-3">Next touch</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((f) => {
              const fm = f.frontmatter
              const overdue = isOverdue(fm.next_touch) && fm.status !== 'archived'
              return (
                <tr key={f.name} className="border-b border-line/40">
                  <td className="py-2.5 pr-3 font-medium text-cream">{fm.alias ?? f.name}</td>
                  <td className="pr-3 text-muted">{platformLabel(config, fm.platform)}</td>
                  <td className="pr-3"><Badge tone={TIER_TONE[fm.tier] ?? 'neutral'}>{fm.tier}</Badge></td>
                  <td className="max-w-[220px] pr-3 text-xs text-muted">{fm.tone}</td>
                  <td className="pr-3 text-xs text-muted">{fm.cadence}</td>
                  <td className="pr-3 tabular-nums">{gbp(fm.total_spend_gbp ?? 0, 0)}</td>
                  <td className="pr-3 text-xs text-muted">{fm.last_contact}</td>
                  <td className={'pr-3 text-xs ' + (overdue ? 'font-semibold text-amber' : 'text-muted')}>
                    {fm.next_touch} {overdue && '· due'}
                  </td>
                  <td><Badge tone={fm.status === 'active' ? 'success' : fm.status === 'cooling' ? 'amber' : 'neutral'}>{fm.status}</Badge></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
