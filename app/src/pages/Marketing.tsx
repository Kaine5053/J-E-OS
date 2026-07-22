import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Badge, Button, Card, Field, Input, Select } from '../components/ui/primitives'
import { Markdown } from '../components/Markdown'
import { api } from '../lib/api'
import type { Campaign, Note } from '../lib/types'
import { platformLabel, useStore } from '../lib/store'
import { today } from '../lib/utils'

const DIR = '03-Areas/Marketing'
const KANBAN: Campaign['status'][] = ['idea', 'planned', 'live', 'review']

export default function Marketing() {
  const { config } = useStore()
  const [notes, setNotes] = useState<Note[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [entry, setEntry] = useState({ date: today(), channel: 'reddit', where: '', action: '', result: '', converted: '' })

  const load = () => api.notes(DIR).then(setNotes)
  useEffect(() => {
    load()
  }, [])

  const tracker = notes.find((n) => n.frontmatter.type === 'channel-tracker')
  const planner = notes.find((n) => n.frontmatter.type === 'campaign-planner')
  const strategy = notes.find((n) => n.frontmatter.type === 'strategy')
  const briefing = useMemo(
    () =>
      notes
        .filter((n) => n.frontmatter.type === 'agent-briefing')
        .sort((a, b) => String(b.frontmatter.week).localeCompare(String(a.frontmatter.week)))[0],
    [notes]
  )

  const campaigns: Campaign[] = planner?.frontmatter.campaigns ?? []

  async function moveCampaign(c: Campaign, dir: 1 | -1) {
    const idx = KANBAN.indexOf(c.status) + dir
    if (idx < 0 || idx >= KANBAN.length || !planner) return
    const next = campaigns.map((x) => (x.id === c.id ? { ...x, status: KANBAN[idx] } : x))
    await api.saveFrontmatter(planner.file, { campaigns: next })
    load()
  }

  async function addTrackerEntry() {
    if (!tracker || !entry.action) return
    await api.saveFrontmatter(tracker.file, { entries: [...(tracker.frontmatter.entries ?? []), entry] })
    setEntry({ date: today(), channel: 'reddit', where: '', action: '', result: '', converted: '' })
    setShowAdd(false)
    load()
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="h-display text-3xl font-bold">Marketing Team</h1>
        <p className="mt-1 text-sm text-muted">Reads and writes <code>vault/03-Areas/Marketing/</code></p>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-7" title="Campaign planner" subtitle="idea → planned → live → review · saved to Campaign-Planner.md">
          <div className="grid grid-cols-4 gap-3">
            {KANBAN.map((col) => (
              <div key={col} className="rounded-xl bg-ink/40 p-2.5">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted">{col}</div>
                <div className="space-y-2">
                  {campaigns.filter((c) => c.status === col).map((c) => (
                    <div key={c.id} className="rounded-lg border border-line bg-surface-2 p-2.5">
                      <div className="text-xs font-medium leading-snug text-cream">{c.title}</div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <Badge tone="crimson">{platformLabel(config, c.platform)}</Badge>
                        <span className="text-[10px] text-muted">{c.target_week}</span>
                      </div>
                      <div className="mt-2 flex justify-between">
                        <Button size="sm" variant="ghost" disabled={col === 'idea'} onClick={() => moveCampaign(c, -1)}>
                          <ChevronLeft size={13} />
                        </Button>
                        <Button size="sm" variant="ghost" disabled={col === 'review'} onClick={() => moveCampaign(c, 1)}>
                          <ChevronRight size={13} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          className="col-span-5"
          title="Latest strategist briefing"
          subtitle={briefing ? `${briefing.frontmatter.week} · generated ${briefing.frontmatter.generated}` : 'ask: “marketing strategist: plan this week”'}
        >
          <div className="max-h-[420px] overflow-y-auto pr-1">
            {briefing ? <Markdown text={briefing.content} /> : <p className="text-sm text-muted">No briefing yet.</p>}
          </div>
        </Card>

        <Card
          className="col-span-7"
          title="Channel tracker"
          subtitle="every action, and only traced conversions"
          actions={
            <Button size="sm" onClick={() => setShowAdd((s) => !s)}>
              <Plus size={13} /> Log action
            </Button>
          }
        >
          {showAdd && (
            <div className="mb-4 grid grid-cols-3 gap-3 rounded-xl border border-line bg-ink/40 p-3">
              <Field label="Date"><Input type="date" value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></Field>
              <Field label="Channel">
                <Select value={entry.channel} onChange={(e) => setEntry({ ...entry, channel: e.target.value })} className="w-full">
                  {['reddit', 'x', 'bluesky', 'chaturbate', 'other'].map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Where (sub / handle)"><Input value={entry.where} onChange={(e) => setEntry({ ...entry, where: e.target.value })} /></Field>
              <Field label="Action"><Input value={entry.action} onChange={(e) => setEntry({ ...entry, action: e.target.value })} /></Field>
              <Field label="Result"><Input value={entry.result} onChange={(e) => setEntry({ ...entry, result: e.target.value })} /></Field>
              <Field label="Converted (traced only)"><Input value={entry.converted} onChange={(e) => setEntry({ ...entry, converted: e.target.value })} /></Field>
              <div className="col-span-3 flex justify-end">
                <Button variant="primary" size="sm" onClick={addTrackerEntry}>Save to vault</Button>
              </div>
            </div>
          )}
          <div className="max-h-[300px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-muted">
                <tr className="border-b border-line">
                  <th className="py-1.5 pr-2">Date</th><th className="pr-2">Channel</th><th className="pr-2">Where</th><th className="pr-2">Action</th><th className="pr-2">Result</th><th>Converted</th>
                </tr>
              </thead>
              <tbody>
                {[...(tracker?.frontmatter.entries ?? [])].reverse().map((e: any, i: number) => (
                  <tr key={i} className="border-b border-line/40 align-top">
                    <td className="py-2 pr-2 whitespace-nowrap text-muted">{e.date}</td>
                    <td className="pr-2"><Badge tone="amber">{e.channel}</Badge></td>
                    <td className="pr-2 text-cream/85">{e.where}</td>
                    <td className="pr-2 text-cream/85">{e.action}</td>
                    <td className="pr-2 text-muted">{e.result}</td>
                    <td className={e.converted && e.converted !== 'none traced' ? 'text-success' : 'text-muted/60'}>{e.converted || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="col-span-5" title="Current strategy" subtitle={strategy ? `Strategy.md · ${strategy.frontmatter.quarter ?? ''}` : ''}>
          <div className="max-h-[300px] overflow-y-auto pr-1">
            {strategy ? <Markdown text={strategy.content} /> : <p className="text-sm text-muted">No strategy note found.</p>}
          </div>
        </Card>
      </div>
    </div>
  )
}
