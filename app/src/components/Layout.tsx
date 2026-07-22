import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { Command } from 'cmdk'
import {
  BarChart3,
  Clapperboard,
  Heart,
  LayoutDashboard,
  Megaphone,
  PoundSterling,
  Search,
} from 'lucide-react'
import { cn } from '../lib/utils'
import { platformLabel, useStore } from '../lib/store'

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/marketing', label: 'Marketing Team', icon: Megaphone },
  { to: '/content', label: 'Content Team', icon: Clapperboard },
  { to: '/accounts', label: 'Accounts & Analytics', icon: BarChart3 },
  { to: '/fans', label: 'Fans CRM', icon: Heart },
  { to: '/finance', label: 'Finance', icon: PoundSterling },
]

function CommandPalette() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { config } = useStore()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const go = (to: string) => {
    navigate(to)
    setOpen(false)
  }

  const platforms = useMemo(() => config?.platforms ?? [], [config])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 pt-[18vh]" onClick={() => setOpen(false)}>
      <div className="glass w-[560px] max-w-[92vw] overflow-hidden p-2" onClick={(e) => e.stopPropagation()}>
        <Command label="Command palette">
          <div className="flex items-center gap-2 border-b border-line px-3 pb-2 pt-1">
            <Search size={14} className="text-muted" />
            <Command.Input
              autoFocus
              placeholder="Jump to…"
              className="w-full bg-transparent py-1 text-sm text-cream placeholder:text-muted/60 focus:outline-none"
            />
          </div>
          <Command.List className="max-h-[320px] overflow-y-auto p-1 text-sm">
            <Command.Empty className="px-3 py-6 text-center text-muted">Nothing found.</Command.Empty>
            <Command.Group heading="Pages" className="px-1 py-1 text-[10px] uppercase tracking-wider text-muted/70">
              {NAV.map((n) => (
                <Command.Item
                  key={n.to}
                  onSelect={() => go(n.to)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm normal-case tracking-normal text-cream aria-selected:bg-crimson/25"
                >
                  <n.icon size={14} className="text-rosegold" /> {n.label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Platforms" className="px-1 py-1 text-[10px] uppercase tracking-wider text-muted/70">
              {platforms.map((p) => (
                <Command.Item
                  key={p}
                  onSelect={() => go(`/accounts/${p}`)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm normal-case tracking-normal text-cream aria-selected:bg-crimson/25"
                >
                  <BarChart3 size={14} className="text-amber" /> {platformLabel(config, p)}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  )
}

export default function Layout() {
  const { error, loading } = useStore()
  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-surface/70 px-4 py-6 backdrop-blur-xl">
        <div className="mb-8 px-2">
          <div className="h-display text-2xl font-bold tracking-tight">
            J<span className="text-crimson-bright">&amp;</span>E OS
          </div>
          <div className="mt-0.5 text-[11px] text-muted">boutique business, run properly</div>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end as any}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors',
                  isActive ? 'bg-crimson/25 text-cream shadow-glow' : 'text-muted hover:bg-surface-2 hover:text-cream'
                )
              }
            >
              <n.icon size={16} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-2 px-2 text-[10px] text-muted/70">
          <p>
            <kbd className="rounded border border-line bg-ink px-1 py-0.5">⌘K</kbd> command palette
          </p>
          <p>Local-first · vault is the source of truth · no telemetry</p>
        </div>
      </aside>
      <main className="ml-60 flex-1 px-8 py-7">
        {error && (
          <div className="glass mb-4 border-crimson/60 p-4 text-sm text-crimson-bright">
            Can't reach the vault server: {error}. Is <code>npm run dev</code> running from <code>app/</code>?
          </div>
        )}
        {loading ? <div className="p-8 text-muted">Opening the vault…</div> : <Outlet />}
      </main>
      <CommandPalette />
    </div>
  )
}
