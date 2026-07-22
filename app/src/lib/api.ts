import type { AlertsDoc, Config, Note, OffPlatformEntry, WeekMetrics } from './types'

async function http<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) throw new Error(`${url}: ${res.status} ${await res.text()}`)
  return res.json()
}

export const api = {
  config: () => http<Config>('/api/config'),
  alerts: () => http<AlertsDoc | null>('/api/alerts'),
  metrics: () => http<WeekMetrics[]>('/api/metrics'),
  saveWeek: (week: string, doc: WeekMetrics) =>
    http(`/api/metrics/${week}`, { method: 'PUT', body: JSON.stringify(doc) }),
  addOffPlatform: (week: string, entry: OffPlatformEntry) =>
    http<WeekMetrics>(`/api/metrics/${week}/off-platform`, {
      method: 'POST',
      body: JSON.stringify(entry),
    }),
  accounts: () => http<Note[]>('/api/accounts'),
  saveAccount: (name: string, patch: Record<string, any>) =>
    http(`/api/accounts/${name}`, { method: 'PUT', body: JSON.stringify(patch) }),
  fans: () => http<Note[]>('/api/fans'),
  addFan: (fan: Record<string, any>) =>
    http('/api/fans', { method: 'POST', body: JSON.stringify(fan) }),
  saveFan: (alias: string, patch: Record<string, any>) =>
    http(`/api/fans/${alias}`, { method: 'PUT', body: JSON.stringify(patch) }),
  notes: (dir: string) => http<Note[]>(`/api/notes?dir=${encodeURIComponent(dir)}`),
  saveFrontmatter: (file: string, patch: Record<string, any>) =>
    http('/api/frontmatter', { method: 'PUT', body: JSON.stringify({ file, patch }) }),
  archiveCsv: (filename: string, content: string) =>
    http('/api/imports', { method: 'POST', body: JSON.stringify({ filename, content }) }),
}
