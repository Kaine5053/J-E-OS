import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from './api'
import type { AlertsDoc, Config, Note, WeekMetrics } from './types'

interface Store {
  config: Config | null
  weeks: WeekMetrics[]
  alerts: AlertsDoc | null
  accounts: Note[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  /** latest week doc (highest week id present) */
  latest: WeekMetrics | undefined
  prev: WeekMetrics | undefined
}

const Ctx = createContext<Store>(null as any)

export function DataProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Config | null>(null)
  const [weeks, setWeeks] = useState<WeekMetrics[]>([])
  const [alerts, setAlerts] = useState<AlertsDoc | null>(null)
  const [accounts, setAccounts] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const [c, m, a, acc] = await Promise.all([api.config(), api.metrics(), api.alerts(), api.accounts()])
      setConfig(c)
      setWeeks(m)
      setAlerts(a)
      setAccounts(acc)
      setError(null)
    } catch (e: any) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const latest = weeks[weeks.length - 1]
  const prev = weeks[weeks.length - 2]

  return (
    <Ctx.Provider value={{ config, weeks, alerts, accounts, loading, error, refresh, latest, prev }}>
      {children}
    </Ctx.Provider>
  )
}

export const useStore = () => useContext(Ctx)

export function platformLabel(config: Config | null, id: string) {
  return config?.platform_labels?.[id] ?? id
}
