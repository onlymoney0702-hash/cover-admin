import { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react'
import clsx from 'clsx'

// ─── Card ─────────────────────────────────────────────────────────────────
export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return <div className={clsx('bg-zinc-900 border border-zinc-800 rounded-xl p-4', className)} onClick={onClick}>{children}</div>
}

// ─── Section Header ────────────────────────────────────────────────────────
export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold text-zinc-100">{children}</h2>
      {sub && <p className="text-sm text-zinc-500 mt-1">{sub}</p>}
    </div>
  )
}

// ─── Label ────────────────────────────────────────────────────────────────
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <label className={clsx('block text-xs font-medium text-zinc-400 mb-1', className)}>{children}</label>
}

// ─── Input ────────────────────────────────────────────────────────────────
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        'w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100',
        'placeholder-zinc-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30',
        'transition-colors',
        className
      )}
      {...props}
    />
  )
}

// ─── Textarea ─────────────────────────────────────────────────────────────
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx(
        'w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100',
        'placeholder-zinc-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30',
        'transition-colors resize-none',
        className
      )}
      {...props}
    />
  )
}

// ─── Select ───────────────────────────────────────────────────────────────
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={clsx(
        'w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100',
        'focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30',
        'transition-colors cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

// ─── Button ───────────────────────────────────────────────────────────────
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}
export function Button({ variant = 'secondary', size = 'md', className, children, ...props }: ButtonProps) {
  const v: Record<BtnVariant, string> = {
    primary: 'bg-red-600 hover:bg-red-500 text-white',
    secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    ghost: 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100',
    danger: 'bg-red-900/40 hover:bg-red-800/60 text-red-400 border border-red-900',
    outline: 'border border-zinc-600 hover:border-zinc-500 text-zinc-300 hover:text-zinc-100',
  }
  const s = { sm: 'text-xs px-2.5 py-1.5', md: 'text-sm px-3 py-2', lg: 'text-sm px-4 py-2.5 font-medium' }
  return (
    <button
      className={clsx('rounded-lg transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed', v[variant], s[size], className)}
      {...props}
    >
      {children}
    </button>
  )
}

// ─── Toggle ───────────────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div className={clsx('w-9 h-5 rounded-full transition-colors', checked ? 'bg-red-600' : 'bg-zinc-700')} />
        <div className={clsx('absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', checked ? 'translate-x-4' : '')} />
      </div>
      {label && <span className="text-sm text-zinc-400">{label}</span>}
    </label>
  )
}

// ─── Slider ───────────────────────────────────────────────────────────────
interface SliderProps { value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void; label?: string; unit?: string }
export function Slider({ value, min = 0, max = 100, step = 1, onChange, label, unit = '' }: SliderProps) {
  return (
    <div>
      {label && (
        <div className="flex justify-between mb-1">
          <span className="text-xs text-zinc-400">{label}</span>
          <span className="text-xs text-zinc-300 font-mono">{value}{unit}</span>
        </div>
      )}
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-red-500"
      />
    </div>
  )
}

// ─── ColorPicker ──────────────────────────────────────────────────────────
export function ColorInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border border-zinc-700 bg-transparent" />
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="font-mono text-xs" />
      </div>
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'zinc' }: { children: ReactNode; color?: 'zinc' | 'red' | 'green' | 'blue' | 'yellow' }) {
  const c = { zinc: 'bg-zinc-800 text-zinc-400', red: 'bg-red-900/50 text-red-400', green: 'bg-green-900/50 text-green-400', blue: 'bg-blue-900/50 text-blue-400', yellow: 'bg-yellow-900/50 text-yellow-400' }
  return <span className={clsx('text-xs px-2 py-0.5 rounded-md font-medium', c[color])}>{children}</span>
}

// ─── Divider ──────────────────────────────────────────────────────────────
export function Divider({ label }: { label?: string }) {
  if (!label) return <hr className="border-zinc-800 my-4" />
  return (
    <div className="flex items-center gap-3 my-4">
      <hr className="flex-1 border-zinc-800" />
      <span className="text-xs text-zinc-600">{label}</span>
      <hr className="flex-1 border-zinc-800" />
    </div>
  )
}

// ─── Grid ─────────────────────────────────────────────────────────────────
export function Grid({ children, cols = 2, className }: { children: ReactNode; cols?: number; className?: string }) {
  const c: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }
  return <div className={clsx('grid gap-3', c[cols] ?? 'grid-cols-2', className)}>{children}</div>
}

// ─── Number Input ─────────────────────────────────────────────────────────
interface NumberInputProps { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label?: string; unit?: string }
export function NumberInput({ value, onChange, min, max, step = 1, label, unit }: NumberInputProps) {
  return (
    <div>
      {label && <Label>{label}{unit ? ` (${unit})` : ''}</Label>}
      <Input type="number" value={value} min={min} max={max} step={step}
        onChange={(e) => onChange(Number(e.target.value))} className="font-mono" />
    </div>
  )
}

// ─── Tab Bar ──────────────────────────────────────────────────────────────
interface Tab { id: string; label: string }
export function TabBar({ tabs, active, onChange }: { tabs: Tab[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="flex gap-1 bg-zinc-800/50 p-1 rounded-lg mb-4">
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={clsx('flex-1 text-xs font-medium py-1.5 px-3 rounded-md transition-colors',
            t.id === active ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
          )}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────
export function EmptyState({ icon, title, desc }: { icon?: ReactNode; title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-zinc-700 mb-3 text-4xl">{icon}</div>}
      <p className="text-zinc-400 font-medium">{title}</p>
      {desc && <p className="text-zinc-600 text-sm mt-1">{desc}</p>}
    </div>
  )
}
