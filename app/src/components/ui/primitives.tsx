import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

export function Card({
  className,
  children,
  title,
  subtitle,
  actions,
}: {
  className?: string
  children: ReactNode
  title?: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={cn('glass p-5', className)}
    >
      {(title || actions) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="h-display text-lg font-semibold leading-tight">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </motion.section>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'subtle' | 'danger'
  size?: 'sm' | 'md'
}

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { className, variant = 'subtle', size = 'md', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-colors disabled:opacity-40',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
        variant === 'primary' && 'bg-crimson text-cream hover:bg-crimson-bright',
        variant === 'subtle' && 'border border-line bg-surface-2 text-cream hover:border-rosegold/50',
        variant === 'ghost' && 'text-muted hover:text-cream',
        variant === 'danger' && 'border border-crimson/60 text-crimson-bright hover:bg-crimson/20',
        className
      )}
      {...props}
    />
  )
})

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-line bg-ink/60 px-3 py-1.5 text-sm text-cream placeholder:text-muted/60 focus:border-rosegold/60 focus:outline-none',
          className
        )}
        {...props}
      />
    )
  }
)

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-line bg-ink/60 px-3 py-2 text-sm text-cream placeholder:text-muted/60 focus:border-rosegold/60 focus:outline-none',
          className
        )}
        {...props}
      />
    )
  }
)

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'rounded-xl border border-line bg-ink/80 px-3 py-1.5 text-sm text-cream focus:border-rosegold/60 focus:outline-none',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: 'neutral' | 'crimson' | 'amber' | 'success' | 'red'
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
        tone === 'neutral' && 'border-line bg-surface-2 text-muted',
        tone === 'crimson' && 'border-crimson/50 bg-crimson/15 text-rosegold',
        tone === 'amber' && 'border-amber/50 bg-amber/10 text-amber',
        tone === 'success' && 'border-success/50 bg-success/10 text-success',
        tone === 'red' && 'border-crimson-bright/70 bg-crimson/25 text-crimson-bright',
        className
      )}
    >
      {children}
    </span>
  )
}

export function Progress({
  value,
  max,
  tone = 'crimson',
  className,
}: {
  value: number
  max: number
  tone?: 'crimson' | 'amber' | 'success' | 'red'
  className?: string
}) {
  const p = Math.min(1, max > 0 ? value / max : 0)
  return (
    <div className={cn('h-2.5 w-full overflow-hidden rounded-full bg-ink/80 border border-line', className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${p * 100}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn(
          'h-full rounded-full',
          tone === 'crimson' && 'bg-crimson-bright',
          tone === 'amber' && 'bg-amber',
          tone === 'success' && 'bg-success',
          tone === 'red' && 'bg-gradient-to-r from-crimson to-crimson-bright'
        )}
      />
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-xs font-medium text-muted">{label}</span>
        {hint && <span className="text-[10px] text-muted/70">{hint}</span>}
      </div>
      {children}
    </label>
  )
}
