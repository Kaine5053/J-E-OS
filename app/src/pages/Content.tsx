import { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge, Button, Card, Field, Input, Select, Textarea } from '../components/ui/primitives'
import { Markdown } from '../components/Markdown'
import { api } from '../lib/api'
import type { Note } from '../lib/types'
import { platformLabel, useStore } from '../lib/store'
import { today } from '../lib/utils'

const DIR = '03-Areas/Content'

export default function Content() {
  const { config } = useStore()
  const [notes, setNotes] = useState<Note[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [entry, setEntry] = useState({ date: today(), platform: 'fansly', observation: '', opportunity: '', logged_by: 'jordan' })

  const load = () => api.notes(DIR).then(setNotes)
  useEffect(() => {
    load()
  }, [])

  const trendLog = notes.find((n) => n.frontmatter.type === 'trend-log')
  const shootPlanner = notes.find((n) => n.frontmatter.type === 'shoot-planner')
  const releaseCal = notes.find((n) => n.frontmatter.type === 'release-calendar')
  const briefing = useMemo(
    () =>
      notes
        .filter((n) => n.frontmatter.type === 'agent-briefing')
        .sort((a, b) => String(b.frontmatter.week).localeCompare(String(a.frontmatter.week)))[0],
    [notes]
  )

  async function addTrend() {
    if (!trendLog || !entry.observation) return
    await api.saveFrontmatter(trendLog.file, { entries: [...(trendLog.frontmatter.entries ?? []), entry] })
    setEntry({ date: today(), platform: 'fansly', observation: '', opportunity: '', logged_by: 'jordan' })
    setShowAdd(false)
    load()
  }

  const releases: any[] = [...(releaseCal?.frontmatter.releases ?? [])].sort((a, b) => String(a.date).localeCompare(String(b.date)))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="h-display text-3xl font-bold">Content Team</h1>
        <p className="mt-1 text-sm text-muted">Reads and writes <code>vault/03-Areas/Content/</code> · trend entries are your own observations, never scraped</p>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card
          className="col-span-7"
          title="Trend log"
          subtitle="what you've seen with your own eyes, per platform"
          actions={
            <Button size="sm" onClick={() => setShowAdd((s) => !s)}>
              <Plus size={13} /> Log observation
            </Button>
          }
        >
          {showAdd && (
            <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl border border-line bg-ink/40 p-3">
              <Field label="Date"><Input type="date" value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></Field>
              <Field label="Platform seen on">
                <Select value={entry.platform} onChange={(e) => setEntry({ ...entry, platform: e.target.value })} className="w-full">
                  {[...(config?.platforms ?? []), 'reddit', 'x', 'bluesky'].map((p) => <option key={p}>{p}</option>)}
                </Select>
              </Field>
              <div className="col-span-2">
                <Field label="Observation (specific beats vague)">
                  <Textarea rows={2} value={entry.observation} onChange={(e) => setEntry({ ...entry, observation: e.target.value })} />
                </Field>
              </div>
              <div className="col-span-2">
                <Field label="Opportunity for our brand">
                  <Textarea rows={2} value={entry.opportunity} onChange={(e) => setEntry({ ...entry, opportunity: e.target.value })} />
                </Field>
              </div>
              <Field label="Logged by">
                <Select value={entry.logged_by} onChange={(e) => setEntry({ ...entry, logged_by: e.target.value })}>
                  <option>jordan</option><option>ellie</option>
                </Select>
              </Field>
              <div className="flex items-end justify-end">
                <Button variant="primary" size="sm" onClick={addTrend}>Save to vault</Button>
              </div>
            </div>
          )}
          <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
            {[...(trendLog?.frontmatter.entries ?? [])].reverse().map((e: any, i: number) => (
              <div key={i} className="rounded-xl border border-line bg-ink/40 p-3">
                <div className="flex items-center gap-2 text-[11px] text-muted">
                  <Badge tone="amber">{e.platform}</Badge>
                  <span>{e.date}</span>
                  <span>· logged by {e.logged_by}</span>
                </div>
                <p className="mt-1.5 text-sm text-cream/90">{e.observation}</p>
                {e.opportunity && <p className="mt-1 text-xs text-rosegold">↳ {e.opportunity}</p>}
              </div>
            ))}
          </div>
        </Card>

        <Card
          className="col-span-5"
          title="Latest trends briefing"
          subtitle={briefing ? `${briefing.frontmatter.week} · generated ${briefing.frontmatter.generated}` : 'ask: “trends analyst: what should we film this weekend?”'}
        >
          <div className="max-h-[440px] overflow-y-auto pr-1">
            {briefing ? <Markdown text={briefing.content} /> : <p className="text-sm text-muted">No briefing yet.</p>}
          </div>
        </Card>

        <Card className="col-span-7" title="Shoot planner" subtitle="weekend bulk shoots · scenes → platform → release date">
          <div className="space-y-4">
            {(shootPlanner?.frontmatter.shoots ?? []).map((s: any) => (
              <div key={s.id} className="rounded-xl border border-line bg-ink/40 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-cream">Shoot · {s.date}</div>
                  <Badge tone={s.status === 'released' ? 'success' : s.status === 'planned' ? 'amber' : 'neutral'}>{s.status}</Badge>
                </div>
                <table className="mt-2 w-full text-xs">
                  <thead className="text-left text-muted">
                    <tr><th className="py-1 pr-2">Scene</th><th className="pr-2">Platform</th><th className="pr-2">Format</th><th>Release</th></tr>
                  </thead>
                  <tbody>
                    {(s.scenes ?? []).map((sc: any, i: number) => (
                      <tr key={i} className="border-t border-line/40">
                        <td className="py-1.5 pr-2 text-cream/85">{sc.scene}</td>
                        <td className="pr-2"><Badge tone="crimson">{platformLabel(config, sc.target_platform)}</Badge></td>
                        <td className="pr-2 text-muted">{sc.format}</td>
                        <td className="text-muted">{sc.release_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </Card>

        <Card className="col-span-5" title="Release calendar" subtitle="the week's drip — one paid drop per day, max">
          <ul className="space-y-2">
            {releases.map((r: any, i: number) => {
              const date = String(r.date).slice(0, 10)
              const day = new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' })
              return (
                <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-ink/40 px-3 py-2 text-sm">
                  <span className="w-14 shrink-0 text-xs font-semibold text-rosegold">{day} {date.slice(8)}</span>
                  <span className="flex-1 text-cream/90">{r.item}</span>
                  <Badge tone="crimson">{platformLabel(config, r.platform)}</Badge>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>
    </div>
  )
}
