'use client'

// Small form and layout controls used by the builder. Plain Tailwind.

import { useId, useState } from 'react'
import { ChevronDown, ChevronUp, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'

export function cx(...c) {
  return c.filter(Boolean).join(' ')
}

const inputCls =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50 disabled:text-slate-400'

export function Field({ label, hint, children, className, id }) {
  return (
    <div className={cx('min-w-0', className)}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">
          {label}
        </label>
      )}
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

export function TextInput({ label, hint, className, value, onChange, ...props }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} className={className} id={id}>
      <input id={id} className={inputCls} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />
    </Field>
  )
}

export function TextArea({ label, hint, className, value, onChange, rows = 3, ...props }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} className={className} id={id}>
      <textarea id={id} rows={rows} className={cx(inputCls, 'resize-y leading-relaxed')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />
    </Field>
  )
}

/** Month picker storing "YYYY-MM" (or "YYYY" text, kept as typed). */
export function MonthInput({ label, value, onChange, disabled, className }) {
  const id = useId()
  const isMonth = !value || /^\d{4}-\d{2}$/.test(value)
  return (
    <Field label={label} className={className} id={id}>
      <input
        id={id}
        type={isMonth ? 'month' : 'text'}
        className={inputCls}
        value={disabled ? '' : value ?? ''}
        disabled={disabled}
        placeholder="YYYY-MM"
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  )
}

export function Checkbox({ label, checked, onChange, className }) {
  return (
    <label className={cx('inline-flex cursor-pointer select-none items-center gap-2 text-sm text-slate-700', className)}>
      <input type="checkbox" className="size-4 rounded border-slate-300 accent-indigo-600" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

export function Switch({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 rounded-lg text-left"
    >
      <span className={cx('relative mt-0.5 inline-flex h-5 w-9 flex-none rounded-full transition-colors', checked ? 'bg-indigo-600' : 'bg-slate-300')}>
        <span className={cx('absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-4.5' : 'translate-x-0.5')} />
      </span>
      <span>
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </button>
  )
}

export function Button({ variant = 'secondary', size = 'md', className, children, ...props }) {
  const v = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 shadow-xs',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    danger: 'text-red-600 hover:bg-red-50',
  }[variant]
  const s = { sm: 'h-8 px-2.5 text-xs gap-1.5', md: 'h-9 px-3.5 text-sm gap-2', icon: 'size-8 justify-center' }[size]
  return (
    <button
      type="button"
      className={cx('inline-flex items-center rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50', v, s, className)}
      {...props}
    >
      {children}
    </button>
  )
}

/** Collapsible card for a form section. */
export function Section({ title, subtitle, children, defaultOpen = true, right }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center gap-2 px-4 py-3">
        <button type="button" onClick={() => setOpen(!open)} className="flex flex-1 items-center gap-2 text-left" aria-expanded={open}>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-slate-900">{title}</span>
            {subtitle && <span className="block text-xs text-slate-500">{subtitle}</span>}
          </span>
          {open ? <ChevronUp className="size-4 text-slate-400" /> : <ChevronDown className="size-4 text-slate-400" />}
        </button>
        {right}
      </div>
      {open && <div className="space-y-4 border-t border-slate-100 px-4 py-4">{children}</div>}
    </section>
  )
}

/** Up / down / remove controls for an entry in a list. */
export function ItemControls({ index, count, onMove, onRemove, label }) {
  return (
    <div className="flex items-center gap-0.5">
      <Button variant="ghost" size="icon" disabled={index === 0} onClick={() => onMove(index, -1)} aria-label={`Move ${label} up`} title="Move up">
        <ArrowUp className="size-3.5" />
      </Button>
      <Button variant="ghost" size="icon" disabled={index === count - 1} onClick={() => onMove(index, 1)} aria-label={`Move ${label} down`} title="Move down">
        <ArrowDown className="size-3.5" />
      </Button>
      <Button variant="danger" size="icon" onClick={() => onRemove(index)} aria-label={`Remove ${label}`} title="Remove">
        <Trash2 className="size-3.5" />
      </Button>
    </div>
  )
}

export function AddButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2 text-sm font-medium text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-700"
    >
      <Plus className="size-4" />
      {children}
    </button>
  )
}

/** Editable list of bullet strings. */
export function BulletsEditor({ value, onChange, placeholder = 'Start with an action verb and add a number…', addLabel = 'Add bullet' }) {
  const list = value?.length ? value : ['']
  const set = (i, v) => onChange(list.map((b, j) => (j === i ? v : b)))
  const move = (i, d) => {
    const next = [...list]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div className="space-y-2">
      {list.map((b, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <span className="mt-2.5 size-1.5 flex-none rounded-full bg-slate-400" />
          <textarea
            rows={b.length > 90 ? 3 : 2}
            className={cx(inputCls, 'resize-y py-1.5 leading-snug')}
            value={b}
            placeholder={placeholder}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                const next = [...list]
                next.splice(i + 1, 0, '')
                onChange(next)
                setTimeout(() => e.target.closest('.space-y-2')?.querySelectorAll('textarea')[i + 1]?.focus(), 0)
              }
            }}
            aria-label={`Bullet ${i + 1}`}
          />
          <div className="flex flex-none flex-col">
            <Button variant="ghost" size="icon" className="size-6" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move bullet up">
              <ArrowUp className="size-3" />
            </Button>
            <Button variant="ghost" size="icon" className="size-6" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Move bullet down">
              <ArrowDown className="size-3" />
            </Button>
          </div>
          <Button variant="danger" size="icon" className="mt-0.5" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove bullet">
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, ''])} className="ml-3 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800">
        <Plus className="size-3.5" /> {addLabel}
      </button>
    </div>
  )
}
