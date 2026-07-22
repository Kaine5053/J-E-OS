export interface Funnel {
  discovery: number
  follows: number
  subscribes: number
  first_ppv: number
  repeat: number
}

export interface PlatformMetrics {
  entry_type: 'manual' | 'import'
  updated?: string
  gross: number
  net: number
  subs_total: number
  subs_new: number
  subs_lost: number
  follows_new: number
  ppv_sales: number
  customs: number
  messages_revenue: number
  funnel: Funnel
}

export interface OffPlatformEntry {
  date: string
  amount_gbp: number
  method: string
  item: string
  buyer_alias: string
  source_platform: string
  notes: string
}

export interface WeekMetrics {
  week: string
  platforms: Record<string, PlatformMetrics>
  off_platform: OffPlatformEntry[]
}

export interface Config {
  off_platform_amber: number
  off_platform_red: number
  platforms: string[]
  platform_labels: Record<string, string>
  chaturbate_token_gbp: number
  tax_year: {
    label: string
    start: string
    end: string
    trading_allowance_gbp: number
    vat_threshold_gbp: number
  }
  field_limits: Record<string, number | string>
}

export interface Alert {
  level: 'red' | 'amber' | 'info'
  platform?: string
  type: string
  value?: number
  threshold?: number
  message: string
}

export interface AlertsDoc {
  generated: string
  generated_by: string
  week: string
  alerts: Alert[]
  actions: string[]
}

export interface Note {
  file: string
  name: string
  frontmatter: Record<string, any>
  content: string
}

export type Archetype = 'subscription' | 'clip-store' | 'marketplace' | 'cam-directory'

export interface Campaign {
  id: string
  title: string
  status: 'idea' | 'planned' | 'live' | 'review'
  platform: string
  target_week: string
  notes: string
}
