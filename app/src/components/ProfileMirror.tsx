import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Field, Input, Textarea } from './ui/primitives'
import { CharCount, CopyButton } from './bits'
import { api } from '../lib/api'
import type { Config, Note } from '../lib/types'

// The four profile archetypes. Each field renders with a copy button and a
// character counter driven by config.field_limits (platforms rarely document
// exact limits — correct config.json as you learn the real ones).

type Props = { note: Note; config: Config; onSaved: () => void }

const asLines = (v: any): string => (Array.isArray(v) ? v.join('\n') : String(v ?? ''))
const fromLines = (s: string): string[] => s.split('\n').map((x) => x.trim()).filter(Boolean)

function limit(config: Config, key: string): number | undefined {
  const v = config.field_limits?.[key]
  return typeof v === 'number' ? v : undefined
}

function TextField({
  label,
  value,
  onChange,
  lim,
  rows,
  words,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  lim?: number
  rows?: number
  words?: boolean
}) {
  return (
    <Field
      label={label}
      hint={
        <span className="inline-flex items-center gap-2">
          <CharCount value={value} limit={lim} words={words} />
          <CopyButton text={value} />
        </span>
      }
    >
      {rows ? (
        <Textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  )
}

export function ProfileMirror({ note, config, onSaved }: Props) {
  const [fm, setFm] = useState<Record<string, any>>(note.frontmatter)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  useEffect(() => setFm(note.frontmatter), [note])

  const set = (k: string, v: any) => setFm((f) => ({ ...f, [k]: v }))
  const arch: string = fm.archetype

  async function save() {
    setSaving(true)
    await api.saveAccount(note.name, fm)
    setSaving(false)
    setSavedAt(new Date().toLocaleTimeString('en-GB'))
    onSaved()
  }

  return (
    <Card
      title="Profile mirror"
      subtitle={
        <>
          archetype: <Badge tone="crimson">{arch}</Badge> · saved to <code>{note.file}</code> · last updated {fm.last_updated}
        </>
      }
      actions={
        <div className="flex items-center gap-2">
          {savedAt && <span className="text-[11px] text-success">saved {savedAt}</span>}
          <Button variant="primary" size="sm" onClick={save} disabled={saving}>
            <Save size={13} /> {saving ? 'Saving…' : 'Save to vault'}
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        {arch === 'subscription' && (
          <>
            <TextField label="Display name" value={fm.display_name ?? ''} onChange={(v) => set('display_name', v)} lim={limit(config, 'subscription_display_name')} />
            <TextField label="Tagline" value={fm.tagline ?? ''} onChange={(v) => set('tagline', v)} lim={limit(config, 'subscription_tagline')} />
            <div className="col-span-2">
              <TextField label="Bio" value={fm.bio ?? ''} onChange={(v) => set('bio', v)} lim={limit(config, 'subscription_bio')} rows={6} />
            </div>
            <TextField label="Tags (one per line)" value={asLines(fm.tags)} onChange={(v) => set('tags', fromLines(v))} rows={5} />
            <TextField label="Links (one per line)" value={asLines(fm.links)} onChange={(v) => set('links', fromLines(v))} rows={5} />
            <div className="col-span-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Tiers (up to 4)</span>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={(fm.tiers ?? []).length >= 4}
                  onClick={() => set('tiers', [...(fm.tiers ?? []), { name: '', price_gbp: 0, benefits: [] }])}
                >
                  <Plus size={13} /> Add tier
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(fm.tiers ?? []).map((t: any, i: number) => (
                  <div key={i} className="rounded-xl border border-line bg-ink/40 p-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Tier name"
                        value={t.name}
                        maxLength={limit(config, 'subscription_tier_name')}
                        onChange={(e) => set('tiers', fm.tiers.map((x: any, j: number) => (j === i ? { ...x, name: e.target.value } : x)))}
                      />
                      <Input
                        className="w-24"
                        type="number"
                        step="0.01"
                        placeholder="£"
                        value={t.price_gbp}
                        onChange={(e) => set('tiers', fm.tiers.map((x: any, j: number) => (j === i ? { ...x, price_gbp: Number(e.target.value) } : x)))}
                      />
                      <Button size="sm" variant="ghost" onClick={() => set('tiers', fm.tiers.filter((_: any, j: number) => j !== i))}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                    <Textarea
                      className="mt-2"
                      rows={3}
                      placeholder="Benefits, one per line"
                      value={asLines(t.benefits)}
                      onChange={(e) => set('tiers', fm.tiers.map((x: any, j: number) => (j === i ? { ...x, benefits: fromLines(e.target.value) } : x)))}
                    />
                    <div className="mt-1 text-right"><CopyButton text={`${t.name} — £${t.price_gbp}\n${asLines(t.benefits)}`} label="copy tier" /></div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {arch === 'clip-store' && (
          <>
            <TextField label="Studio name" value={fm.studio_name ?? ''} onChange={(v) => set('studio_name', v)} lim={limit(config, 'clipstore_studio_name')} />
            <TextField label="Tracking-tag convention" value={fm.tracking_tag_convention ?? ''} onChange={(v) => set('tracking_tag_convention', v)} />
            <div className="col-span-2">
              <TextField label="Studio description" value={fm.studio_description ?? ''} onChange={(v) => set('studio_description', v)} rows={5} />
            </div>
            <TextField label="Category focus (one per line)" value={asLines(fm.category_focus)} onChange={(v) => set('category_focus', fromLines(v))} rows={5} />
            <TextField label="Links (one per line)" value={asLines(fm.links)} onChange={(v) => set('links', fromLines(v))} rows={5} />
            <div className="col-span-2">
              <TextField
                label="Default clip description template"
                value={fm.clip_description_template ?? ''}
                onChange={(v) => set('clip_description_template', v)}
                rows={6}
                words
                lim={limit(config, 'clips4sale_description_words')}
              />
            </div>
          </>
        )}

        {arch === 'marketplace' && (
          <>
            <div className="col-span-2">
              <TextField label="Profile bio" value={fm.profile_bio ?? ''} onChange={(v) => set('profile_bio', v)} lim={limit(config, 'marketplace_bio')} rows={5} />
            </div>
            <TextField label="Banner text" value={fm.banner_text ?? ''} onChange={(v) => set('banner_text', v)} lim={limit(config, 'marketplace_banner')} />
            <TextField label="Categories (one per line)" value={asLines(fm.categories)} onChange={(v) => set('categories', fromLines(v))} rows={4} />
            <div className="col-span-2 rounded-xl border border-line bg-ink/40 p-3">
              <div className="mb-2 text-xs font-semibold text-rosegold">Listing template</div>
              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label="Title pattern"
                  value={fm.listing_template?.title ?? ''}
                  onChange={(v) => set('listing_template', { ...fm.listing_template, title: v })}
                  lim={limit(config, 'marketplace_listing_title')}
                />
                <Field label="Default price (£)">
                  <Input
                    type="number"
                    value={fm.listing_template?.price_gbp ?? 0}
                    onChange={(e) => set('listing_template', { ...fm.listing_template, price_gbp: Number(e.target.value) })}
                  />
                </Field>
                <div className="col-span-2">
                  <TextField
                    label="Description pattern"
                    value={fm.listing_template?.description ?? ''}
                    onChange={(v) => set('listing_template', { ...fm.listing_template, description: v })}
                    rows={5}
                  />
                </div>
              </div>
            </div>
            <TextField label="Links (one per line)" value={asLines(fm.links)} onChange={(v) => set('links', fromLines(v))} rows={3} />
          </>
        )}

        {arch === 'cam-directory' && (
          <>
            <div className="col-span-2">
              <TextField label="Room title" value={fm.room_title ?? ''} onChange={(v) => set('room_title', v)} lim={limit(config, 'cam_room_title')} />
            </div>
            <div className="col-span-2">
              <TextField label="Bio panel (HTML source — paste whole)" value={fm.bio_panel_html ?? ''} onChange={(v) => set('bio_panel_html', v)} lim={limit(config, 'cam_bio_html')} rows={8} />
            </div>
            <TextField label="Tags (one per line)" value={asLines(fm.tags)} onChange={(v) => set('tags', fromLines(v))} rows={4} />
            <TextField label="Availability note" value={fm.availability_note ?? ''} onChange={(v) => set('availability_note', v)} rows={4} />
            <div className="rounded-xl border border-line bg-ink/40 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-rosegold">Tip menu (action + tokens)</span>
                <Button size="sm" variant="ghost" onClick={() => set('tip_menu', [...(fm.tip_menu ?? []), { action: '', tokens: 0 }])}><Plus size={13} /></Button>
              </div>
              <div className="space-y-2">
                {(fm.tip_menu ?? []).map((t: any, i: number) => (
                  <div key={i} className="flex gap-2">
                    <Input value={t.action} placeholder="Action" onChange={(e) => set('tip_menu', fm.tip_menu.map((x: any, j: number) => (j === i ? { ...x, action: e.target.value } : x)))} />
                    <Input className="w-20" type="number" value={t.tokens} onChange={(e) => set('tip_menu', fm.tip_menu.map((x: any, j: number) => (j === i ? { ...x, tokens: Number(e.target.value) } : x)))} />
                    <Button size="sm" variant="ghost" onClick={() => set('tip_menu', fm.tip_menu.filter((_: any, j: number) => j !== i))}><Trash2 size={13} /></Button>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-right">
                <CopyButton text={(fm.tip_menu ?? []).map((t: any) => `${t.action} — ${t.tokens} tk`).join('\n')} label="copy menu" />
              </div>
            </div>
            <div className="rounded-xl border border-line bg-ink/40 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-rosegold">Rates</span>
                <Button size="sm" variant="ghost" onClick={() => set('rates', [...(fm.rates ?? []), { service: '', rate: '' }])}><Plus size={13} /></Button>
              </div>
              <div className="space-y-2">
                {(fm.rates ?? []).map((r: any, i: number) => (
                  <div key={i} className="flex gap-2">
                    <Input value={r.service} placeholder="Service" onChange={(e) => set('rates', fm.rates.map((x: any, j: number) => (j === i ? { ...x, service: e.target.value } : x)))} />
                    <Input className="w-32" value={r.rate} placeholder="Rate" onChange={(e) => set('rates', fm.rates.map((x: any, j: number) => (j === i ? { ...x, rate: e.target.value } : x)))} />
                    <Button size="sm" variant="ghost" onClick={() => set('rates', fm.rates.filter((_: any, j: number) => j !== i))}><Trash2 size={13} /></Button>
                  </div>
                ))}
              </div>
            </div>
            {fm.services_checklist !== undefined && (
              <div className="col-span-2">
                <TextField label="Services checklist (AdultWork tick-boxes — one per line; in-person stays off this list)" value={asLines(fm.services_checklist)} onChange={(v) => set('services_checklist', fromLines(v))} rows={5} />
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
