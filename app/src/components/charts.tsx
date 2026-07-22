import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Funnel } from '../lib/types'
import { gbp } from '../lib/utils'

const CRIMSON = 'var(--chart-crimson)'
const AMBER = 'var(--chart-amber)'

const tooltipStyle = {
  contentStyle: {
    background: 'rgba(22,16,25,0.95)',
    border: '1px solid #2A1E2E',
    borderRadius: 12,
    fontSize: 12,
    color: '#F2E9E4',
  },
  itemStyle: { color: '#F2E9E4' },
  labelStyle: { color: '#9A8AA0' },
}

/** 12-week revenue: on-platform vs off-platform, stacked. Two series → legend rendered by caller. */
export function RevenueStackChart({
  data,
}: {
  data: { week: string; on: number; off: number }[]
}) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="0" />
        <XAxis dataKey="week" tickFormatter={(w: string) => w.slice(5)} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v: number) => gbp(v)} axisLine={false} tickLine={false} width={56} />
        <Tooltip {...tooltipStyle} formatter={(v: any, name: any) => [gbp(Number(v), 2), name]} />
        <Area type="monotone" dataKey="on" name="On-platform (net)" stackId="1" stroke={CRIMSON} strokeWidth={2} fill={CRIMSON} fillOpacity={0.25} />
        <Area type="monotone" dataKey="off" name="Off-platform" stackId="1" stroke={AMBER} strokeWidth={2} fill={AMBER} fillOpacity={0.25} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function MoneyLineChart({
  data,
  dataKey,
  name,
  height = 200,
}: {
  data: any[]
  dataKey: string
  name: string
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="week" tickFormatter={(w: string) => w.slice(5)} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v: number) => gbp(v)} axisLine={false} tickLine={false} width={56} />
        <Tooltip {...tooltipStyle} formatter={(v: any) => [gbp(Number(v), 2), name]} />
        <Line type="monotone" dataKey={dataKey} name={name} stroke={CRIMSON} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function CountLineChart({
  data,
  dataKey,
  name,
  height = 200,
}: {
  data: any[]
  dataKey: string
  name: string
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="week" tickFormatter={(w: string) => w.slice(5)} axisLine={false} tickLine={false} />
        <YAxis axisLine={false} tickLine={false} width={40} />
        <Tooltip {...tooltipStyle} />
        <Line type="monotone" dataKey={dataKey} name={name} stroke={AMBER} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

const FUNNEL_STAGES: { key: keyof Funnel; label: string }[] = [
  { key: 'discovery', label: 'Discovery' },
  { key: 'follows', label: 'Follows' },
  { key: 'subscribes', label: 'Subscribes' },
  { key: 'first_ppv', label: 'First PPV' },
  { key: 'repeat', label: 'Repeat' },
]

/** Single-hue funnel — magnitude, one series, direct value labels. */
export function FunnelChart({ funnel, height = 210 }: { funnel: Funnel; height?: number }) {
  const data = FUNNEL_STAGES.map((s) => ({ stage: s.label, value: funnel[s.key] ?? 0 }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 44, left: 8, bottom: 4 }} barCategoryGap={6}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="stage" axisLine={false} tickLine={false} width={72} />
        <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(200,144,126,0.06)' }} />
        <Bar dataKey="value" name="count" fill={CRIMSON} radius={[0, 4, 4, 0]} barSize={16}
          label={{ position: 'right', fill: '#9A8AA0', fontSize: 11 }}>
          {data.map((_, i) => (
            <Cell key={i} fillOpacity={1 - i * 0.13} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: it.color }} />
          {it.label}
        </span>
      ))}
    </div>
  )
}

export const CHART_COLORS = { crimson: '#C24358', amber: '#C28432' }
