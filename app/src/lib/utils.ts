import { clsx, type ClassValue } from 'clsx'

export const cn = (...inputs: ClassValue[]) => clsx(inputs)

export const gbp = (n: number, dp = 0) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  }).format(n)

export const pct = (n: number, dp = 0) => `${(n * 100).toFixed(dp)}%`

export const round2 = (n: number) => Math.round(n * 100) / 100

// ---- ISO week helpers ----------------------------------------------------

export function isoWeekOf(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day) // Thursday of this week decides the year
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export const currentWeek = () => isoWeekOf(new Date())

export const isoWeekOfDateString = (s: string) => {
  const d = new Date(s + 'T00:00:00Z')
  return isNaN(d.getTime()) ? null : isoWeekOf(d)
}

export const today = () => new Date().toISOString().slice(0, 10)

// ---- metrics maths -------------------------------------------------------

import type { WeekMetrics } from './types'

/** Off-platform revenue attributed to a platform (excludes `-direct` sources). */
export function offForPlatform(week: WeekMetrics | undefined, platform: string): number {
  if (!week) return 0
  return (week.off_platform || [])
    .filter((e) => e.source_platform === platform)
    .reduce((s, e) => s + (Number(e.amount_gbp) || 0), 0)
}

/** Share of a platform's attributed revenue taken off-platform. */
export function offPlatformShare(week: WeekMetrics | undefined, platform: string): number {
  if (!week) return 0
  const off = offForPlatform(week, platform)
  const net = week.platforms?.[platform]?.net ?? 0
  const total = net + off
  return total > 0 ? off / total : 0
}

export const onPlatformTotal = (w: WeekMetrics | undefined) =>
  w ? Object.values(w.platforms || {}).reduce((s, p) => s + (p.net || 0), 0) : 0

export const offPlatformTotal = (w: WeekMetrics | undefined) =>
  w ? (w.off_platform || []).reduce((s, e) => s + (Number(e.amount_gbp) || 0), 0) : 0

export function emptyPlatformMetrics(entryType: 'manual' | 'import' = 'manual') {
  return {
    entry_type: entryType,
    updated: today(),
    gross: 0,
    net: 0,
    subs_total: 0,
    subs_new: 0,
    subs_lost: 0,
    follows_new: 0,
    ppv_sales: 0,
    customs: 0,
    messages_revenue: 0,
    funnel: { discovery: 0, follows: 0, subscribes: 0, first_ppv: 0, repeat: 0 },
  }
}
