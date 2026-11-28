import { useEffect, useState } from 'react'
import { PACKS, SOUNDS } from '../data/phrases'
import { db } from '../lib/db'
import { resolve } from '../lib/settings'
import { Button, Card, PhraseDetail, PlayControls, useSettings } from './ui'

export function Phrases() {
  const { settings, update } = useSettings()
  const [open, setOpen] = useState<string | null>(null)
  const [started, setStarted] = useState<Set<string>>(new Set())
  const [detail, setDetail] = useState<string | null>(null)

  useEffect(() => {
    db.cards
      .where('kind')
      .equals('speak')
      .primaryKeys()
      .then((ks) => setStarted(new Set(ks.map((k) => k.split(':')[0]))))
  }, [])

  return (
    <div className="space-y-4">
      <header className="pt-2">
        <h1 className="text-3xl font-bold text-ink dark:text-white">Phrases</h1>
        <p className="text-zinc-600 dark:text-zinc-300">Browse, listen, and choose what to learn next.</p>
      </header>

      <Card className="space-y-3">
        <button className="flex w-full items-center justify-between text-left" onClick={() => setOpen(open === 'sounds' ? null : 'sounds')}>
          <span>
            <span className="block font-semibold text-ink dark:text-white">🔤 Sounds of Romanian</span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">How to read the pronunciation guide</span>
          </span>
          <Chevron open={open === 'sounds'} />
        </button>
        {open === 'sounds' && (
          <div className="space-y-3 pt-2">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Romanian is spelled very regularly. Once you know these few sounds you can say almost any word. In the guide, <b>CAPS</b>{' '}
              marks the stressed syllable.
            </p>
            {SOUNDS.map((s) => (
              <div key={s.letter} className="flex items-center gap-3 border-t border-line pt-3 dark:border-zinc-800">
                <span className="w-16 shrink-0 text-xl font-bold text-flag-blue dark:text-blue-300">{s.letter}</span>
                <span className="flex-1 text-sm text-zinc-700 dark:text-zinc-300">
                  {s.sound}
                  <br />
                  <span className="text-zinc-500">
                    <b lang="ro">{s.example}</b>: {s.exampleEn}
                  </span>
                </span>
                <PlayControls text={s.example} size="sm" />
              </div>
            ))}
          </div>
        )}
      </Card>

      {PACKS.map((pack) => {
        const count = pack.phrases.filter((_, i) => started.has(`${pack.id}-${i + 1}`)).length
        const isOpen = open === pack.id
        const pct = Math.round((count / pack.phrases.length) * 100)
        return (
          <Card key={pack.id} className="space-y-3">
            <button className="flex w-full items-center gap-3 text-left" onClick={() => setOpen(isOpen ? null : pack.id)}>
              <span className="text-3xl">{pack.icon}</span>
              <span className="flex-1">
                <span className="block font-semibold text-ink dark:text-white">
                  {pack.title} <span className="font-normal text-zinc-500 dark:text-zinc-400" lang="ro">· {pack.roTitle}</span>
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <span className="block h-full rounded-full bg-flag-blue dark:bg-blue-400" style={{ width: `${pct}%` }} />
                </span>
                <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">
                  {count}/{pack.phrases.length} started
                  {settings.focus === pack.id && ' · ⭐ learning next'}
                </span>
              </span>
              <Chevron open={isOpen} />
            </button>
            {isOpen && (
              <div className="space-y-1 pt-1">
                <p className="pb-2 text-sm text-zinc-600 dark:text-zinc-300">{pack.blurb}</p>
                {settings.focus !== pack.id ? (
                  <Button variant="secondary" className="mb-2 w-full" onClick={() => update({ focus: pack.id })}>
                    ⭐ Learn this pack next
                  </Button>
                ) : (
                  <Button variant="ghost" className="mb-2 w-full" onClick={() => update({ focus: null })}>
                    Clear focus (back to the default order)
                  </Button>
                )}
                {pack.phrases.map((raw, i) => {
                  const id = `${pack.id}-${i + 1}`
                  const p = resolve({ ...raw, id, packId: pack.id }, settings)
                  const expanded = detail === id
                  return (
                    <div key={id} className="border-t border-line py-2 dark:border-zinc-800">
                      <div className="flex items-center gap-3">
                        <button className="flex-1 text-left" onClick={() => setDetail(expanded ? null : id)}>
                          <span className="block font-semibold text-ink dark:text-white" lang="ro">
                            {started.has(id) && <span className="mr-1 text-emerald-600">●</span>}
                            {p.ro}
                          </span>
                          <span className="text-sm text-zinc-500 dark:text-zinc-400">{p.en}</span>
                        </button>
                        {!expanded && <PlayControls text={p.ro} size="sm" />}
                      </div>
                      {expanded && (
                        <div className="pt-3">
                          <PhraseDetail p={p} />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-5 shrink-0 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
