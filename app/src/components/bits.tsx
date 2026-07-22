import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Check, Copy, Minus } from 'lucide-react'
import { Badge, Button } from './ui/primitives'
import { cn, gbp } from '../lib/utils'

/** Data provenance chip: CSV import vs manual entry + last-updated date. */
export function FreshnessChip({ entryType, date }: { entryType?: string; date?: string }) {
  if (!entryType) return <Badge tone="neutral">no data</Badge>
  return (
    <Badge tone={entryType === 'import' ? 'success' : 'neutral'}>
      {entryType === 'import' ? 'CSV' : 'manual'}
      {date ? ` · ${date}` : ''}
    </Badge>
  )
}

/** Trend vs last week. `money` formats as GBP; otherwise raw count. */
export function Delta({ current, prev, money = false }: { current: number; prev: number | undefined; money?: boolean }) {
  if (prev === undefined || prev === null)
    return <span className="text-[11px] text-muted/70">no prior week</span>
  const diff = current - prev
  const fmt = money ? gbp(Math.abs(diff), Math.abs(diff) < 10 ? 2 : 0) : String(Math.abs(Math.round(diff)))
  const up = diff > 0
  const flat = Math.abs(diff) < (money ? 0.005 : 0.5)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-[11px] font-medium',
        flat ? 'text-muted' : up ? 'text-success' : 'text-crimson-bright'
      )}
    >
      {flat ? <Minus size={11} /> : up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
      {flat ? 'level' : `${fmt} vs last wk`}
    </span>
  )
}

/** Copy-to-clipboard button with a character/word counter for mirror fields. */
export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <Button
      size="sm"
      variant="ghost"
      title="Copy to clipboard"
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setDone(true)
        setTimeout(() => setDone(false), 1200)
      }}
    >
      {done ? <Check size={13} className="text-success" /> : <Copy size={13} />}
      {label}
    </Button>
  )
}

export function CharCount({ value, limit, words = false }: { value: string; limit?: number; words?: boolean }) {
  const n = words ? (value.trim() ? value.trim().split(/\s+/).length : 0) : value.length
  const over = limit !== undefined && n > limit
  const near = limit !== undefined && !over && n > limit * 0.9
  return (
    <span className={cn('tabular-nums', over ? 'text-crimson-bright font-semibold' : near ? 'text-amber' : 'text-muted/70')}>
      {n}
      {limit ? ` / ${limit}` : ''} {words ? 'words' : 'chars'}
    </span>
  )
}
