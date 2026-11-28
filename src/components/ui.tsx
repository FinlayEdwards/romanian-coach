import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Settings } from '../lib/settings'
import type { ResolvedPhrase } from '../lib/settings'
import { speak, stop } from '../lib/speech'

// ---------- Settings context ----------

export interface SettingsCtx {
  settings: Settings
  update: (patch: Partial<Settings>) => void
}
export const SettingsContext = createContext<SettingsCtx | null>(null)
export function useSettings(): SettingsCtx {
  const c = useContext(SettingsContext)
  if (!c) throw new Error('SettingsContext missing')
  return c
}

/** Returns helpers to play Romanian / English with the user's voice settings. */
export function useVoice() {
  const { settings } = useSettings()
  return {
    ro: (text: string, slow = false) =>
      speak(text, { lang: 'ro', rate: slow ? settings.rate * 0.6 : settings.rate, voice: settings.roVoice }),
    en: (text: string) => speak(text, { lang: 'en', rate: 1, voice: settings.enVoice }),
    stop,
  }
}

// ---------- Primitives ----------

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-flag-blue text-white active:bg-flag-blue/85 dark:bg-blue-500 dark:active:bg-blue-500/85',
  secondary:
    'bg-white text-ink border border-line active:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700 dark:active:bg-zinc-700',
  ghost: 'text-flag-blue active:bg-flag-blue/10 dark:text-blue-300 dark:active:bg-blue-300/10',
  danger: 'bg-flag-red text-white active:bg-flag-red/85',
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...rest
}: { children: ReactNode; variant?: Variant } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`min-h-12 rounded-2xl px-5 font-semibold transition-colors disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl bg-white p-5 shadow-sm ring-1 ring-line dark:bg-zinc-900 dark:ring-zinc-800 ${className}`}>
      {children}
    </div>
  )
}

export function SpeakerIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 5a10 10 0 0 1 0 14" />
    </svg>
  )
}

export function TurtleIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M4 15c0-4 3.5-7 8-7s8 3 8 7H4z" />
      <path d="M20 15h1.5a1.5 1.5 0 0 0 0-3H20" />
      <path d="M7 15v3M17 15v3" />
    </svg>
  )
}

export function MicIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
    </svg>
  )
}

/** Big round play button plus a slow-speed button. */
export function PlayControls({ text, size = 'lg' }: { text: string; size?: 'lg' | 'sm' }) {
  const voice = useVoice()
  const [busy, setBusy] = useState<'n' | 's' | null>(null)
  const play = async (slow: boolean) => {
    setBusy(slow ? 's' : 'n')
    await voice.ro(text, slow)
    setBusy(null)
  }
  const big = size === 'lg'
  return (
    <div className="flex items-center gap-3">
      <button
        aria-label="Play"
        onClick={() => play(false)}
        className={`grid place-items-center rounded-full bg-flag-blue text-white shadow-md active:scale-95 dark:bg-blue-500 ${big ? 'size-16' : 'size-11'} ${busy === 'n' ? 'animate-pulse' : ''}`}
      >
        <SpeakerIcon className={big ? 'size-7' : 'size-5'} />
      </button>
      <button
        aria-label="Play slowly"
        onClick={() => play(true)}
        className={`grid place-items-center rounded-full bg-flag-yellow/90 text-ink shadow-sm active:scale-95 ${big ? 'size-12' : 'size-9'} ${busy === 's' ? 'animate-pulse' : ''}`}
      >
        <TurtleIcon className={big ? 'size-6' : 'size-4'} />
      </button>
    </div>
  )
}

/** The full Romanian side of a phrase: text, pronunciation, breakdown, note. */
export function PhraseDetail({ p, showControls = true }: { p: ResolvedPhrase; showControls?: boolean }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-3xl font-bold leading-tight text-ink dark:text-white" lang="ro">
            {p.ro}
          </p>
          <p className="mt-1 text-base font-medium tracking-wide text-flag-blue dark:text-blue-300">{p.pron}</p>
        </div>
        {p.register && (
          <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {p.register === 'formal' ? 'polite' : 'casual'}
          </span>
        )}
      </div>
      {showControls && <PlayControls text={p.ro} />}
      {p.words.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {p.words.map((w, i) => (
            <span key={i} className="rounded-xl bg-zinc-100 px-2.5 py-1.5 text-sm dark:bg-zinc-800">
              <span className="font-semibold text-ink dark:text-white" lang="ro">
                {w.ro}
              </span>
              <span className="text-zinc-500 dark:text-zinc-400"> · {w.en}</span>
            </span>
          ))}
        </div>
      )}
      {p.note && <p className="rounded-2xl bg-flag-yellow/20 p-3 text-sm text-ink dark:bg-flag-yellow/10 dark:text-zinc-200">💡 {p.note}</p>}
    </div>
  )
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-800">
      {options.map((o) => (
        <button
          key={String(o.value)}
          onClick={() => onChange(o.value)}
          className={`min-h-10 flex-1 rounded-xl px-3 text-sm font-semibold transition-colors ${
            o.value === value ? 'bg-white text-ink shadow-sm dark:bg-zinc-600 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
