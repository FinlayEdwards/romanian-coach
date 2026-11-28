import { useCallback, useEffect, useRef, useState } from 'react'
import { PACK_BY_ID } from '../data/phrases'
import { hasRecognition, listen, score } from '../lib/recognition'
import { resolve } from '../lib/settings'
import { introduce, nextItem, previewIntervals, review, stats, Rating, type Grade, type NextItem, type Stats } from '../lib/srs'
import { Button, Card, MicIcon, PhraseDetail, PlayControls, useSettings, useVoice } from './ui'

export function Practice() {
  const { settings } = useSettings()
  const [inSession, setInSession] = useState(false)
  const [s, setS] = useState<Stats | null>(null)

  useEffect(() => {
    if (!inSession) stats().then(setS)
  }, [inSession])

  if (inSession) return <Session onExit={() => setInSession(false)} />

  const newLeft = s ? Math.max(0, settings.newPerDay - s.newToday) : 0
  return (
    <div className="space-y-5">
      <header className="pt-2">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{todayLabel()}</p>
        <h1 className="text-3xl font-bold text-ink dark:text-white">Bună{settings.name ? `, ${settings.name}` : ''}!</h1>
      </header>

      <Card className="space-y-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          <Stat value={s?.streak ?? 0} label="day streak" accent="text-flag-red" />
          <Stat value={s?.dueNow ?? 0} label="to review" accent="text-flag-blue dark:text-blue-300" />
          <Stat value={newLeft} label="new left today" accent="text-amber-600 dark:text-flag-yellow" />
        </div>
        <Button className="w-full text-lg" onClick={() => setInSession(true)}>
          {s && s.learned === 0 ? 'Start your first lesson' : 'Start practice'}
        </Button>
      </Card>

      <Card className="space-y-2">
        <h2 className="font-semibold text-ink dark:text-white">How a session works</h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-zinc-600 dark:text-zinc-300">
          <li>
            <b>New phrases:</b> listen, then repeat out loud along with the audio.
          </li>
          <li>
            <b>Speaking:</b> you see English. <b>Say it in Romanian out loud</b> before you tap reveal.
          </li>
          <li>
            <b>Listening:</b> you hear Romanian. Work out what it means.
          </li>
          <li>Be honest when you rate yourself. The app brings back the phrases you find hard more often.</li>
        </ol>
      </Card>

      {s && s.learned > 0 && (
        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          {s.learned} phrases started · {s.reviewsToday} reviews today
        </p>
      )}
    </div>
  )
}

function Stat({ value, label, accent }: { value: number; label: string; accent: string }) {
  return (
    <div>
      <div className={`text-3xl font-bold tabular-nums ${accent}`}>{value}</div>
      <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
    </div>
  )
}

function todayLabel() {
  return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

// ---------- Session ----------

function Session({ onExit }: { onExit: () => void }) {
  const { settings } = useSettings()
  const voice = useVoice()
  const [item, setItem] = useState<NextItem | undefined>(undefined)
  const [bonus, setBonus] = useState(0)
  const [done, setDone] = useState(0)
  const lastId = useRef<string | undefined>(undefined)

  const advance = useCallback(
    async (extra = bonus) => {
      voice.stop()
      setItem(undefined)
      setItem(await nextItem(settings, extra, lastId.current))
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings, bonus],
  )

  useEffect(() => {
    advance()
    return () => voice.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const finish = async (id: string) => {
    lastId.current = id
    setDone((d) => d + 1)
    await advance()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pt-1">
        <button onClick={onExit} className="min-h-11 px-1 font-semibold text-flag-blue dark:text-blue-300">
          ← Done
        </button>
        <span className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400">{done} done</span>
      </div>

      {item === undefined && <div className="h-64 animate-pulse rounded-3xl bg-zinc-200/60 dark:bg-zinc-800" />}

      {item === null && (
        <Card className="space-y-4 text-center">
          <p className="text-5xl">🎉</p>
          <h2 className="text-2xl font-bold text-ink dark:text-white">Gata! All done for now.</h2>
          <p className="text-zinc-600 dark:text-zinc-300">
            Come back later for more reviews. You could also use your new phrases on {settings.partner || 'your partner'} today.
          </p>
          <div className="flex flex-col gap-2">
            <Button
              onClick={() => {
                const b = bonus + 5
                setBonus(b)
                advance(b)
              }}
            >
              Learn 5 more phrases
            </Button>
            <Button variant="secondary" onClick={onExit}>
              Back home
            </Button>
          </div>
        </Card>
      )}

      {item?.type === 'new' && (
        <NewPhrase
          key={item.phrase.id}
          item={item}
          onDone={async () => {
            await introduce(item.phrase.id)
            await finish(`${item.phrase.id}:speak`)
          }}
        />
      )}

      {item?.type === 'review' && (
        <ReviewCard
          key={item.row.id + item.row.dueAt.getTime()}
          item={item}
          onGrade={async (g) => {
            await review(item.row.id, g)
            await finish(item.row.id)
          }}
        />
      )}
    </div>
  )
}

function PackChip({ packId }: { packId: string }) {
  const pack = PACK_BY_ID.get(packId)
  if (!pack) return null
  return (
    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
      {pack.icon} {pack.title}
    </span>
  )
}

function NewPhrase({ item, onDone }: { item: Extract<NextItem, { type: 'new' }>; onDone: () => void }) {
  const { settings } = useSettings()
  const voice = useVoice()
  const p = resolve(item.phrase, settings)
  const [reps, setReps] = useState(0)

  useEffect(() => {
    if (settings.autoPlay) voice.ro(p.ro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-flag-yellow">New phrase</span>
        <PackChip packId={p.packId} />
      </div>
      <p className="text-lg text-zinc-600 dark:text-zinc-300">{p.en}</p>
      <PhraseDetail p={p} />
      <div className="rounded-2xl border border-dashed border-line p-3 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
        <b>Shadow it:</b> play it and say it out loud along with the audio, 3 times.
        <div className="mt-2 flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`size-3 rounded-full ${i < reps ? 'bg-flag-blue dark:bg-blue-400' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
          ))}
          <button
            className="ml-auto min-h-10 rounded-xl px-3 font-semibold text-flag-blue active:bg-flag-blue/10 dark:text-blue-300"
            onClick={async () => {
              setReps((r) => Math.min(3, r + 1))
              await voice.ro(p.ro)
            }}
          >
            Play & repeat
          </button>
        </div>
      </div>
      <Button className="w-full" onClick={onDone}>
        {reps >= 3 ? 'Got it →' : 'Continue →'}
      </Button>
    </Card>
  )
}

const GRADES: { g: Grade; label: string; cls: string }[] = [
  { g: Rating.Again, label: 'Forgot', cls: 'bg-flag-red/10 text-flag-red dark:bg-flag-red/20 dark:text-red-300' },
  { g: Rating.Hard, label: 'Hard', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { g: Rating.Good, label: 'Good', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { g: Rating.Easy, label: 'Easy', cls: 'bg-flag-blue/10 text-flag-blue dark:bg-blue-400/15 dark:text-blue-300' },
]

function ReviewCard({ item, onGrade }: { item: Extract<NextItem, { type: 'review' }>; onGrade: (g: Grade) => void }) {
  const { settings } = useSettings()
  const voice = useVoice()
  const p = resolve(item.phrase, settings)
  const isListen = item.row.kind === 'listen'
  const [revealed, setRevealed] = useState(false)
  const [intervals, setIntervals] = useState<Record<number, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    previewIntervals(item.row.id).then(setIntervals)
    if (isListen) voice.ro(p.ro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reveal = () => {
    setRevealed(true)
    if (!isListen && settings.autoPlay) voice.ro(p.ro)
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold uppercase tracking-wider ${isListen ? 'text-emerald-600 dark:text-emerald-400' : 'text-flag-blue dark:text-blue-300'}`}>
          {isListen ? '👂 What does this mean?' : '🗣️ Say it in Romanian'}
        </span>
        <PackChip packId={p.packId} />
      </div>

      {isListen ? (
        !revealed && (
          <div className="flex flex-col items-center gap-4 py-6">
            <PlayControls text={p.ro} />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Listen, then say the meaning in English.</p>
          </div>
        )
      ) : (
        <div className="space-y-4">
          <p className="text-2xl font-semibold text-ink dark:text-white">{p.en}</p>
          {!revealed && <p className="text-sm text-zinc-500 dark:text-zinc-400">Say it out loud first, then reveal.</p>}
          {!revealed && settings.mic && hasRecognition && <MicCheck target={p.ro} />}
        </div>
      )}

      {revealed && (
        <div className="space-y-4 border-t border-line pt-4 dark:border-zinc-800">
          {isListen && <p className="text-xl font-semibold text-ink dark:text-white">{p.en}</p>}
          <PhraseDetail p={p} />
        </div>
      )}

      {!revealed ? (
        <Button className="w-full" onClick={reveal}>
          Reveal
        </Button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {GRADES.map(({ g, label, cls }) => (
            <button
              key={g}
              disabled={busy}
              onClick={() => {
                setBusy(true)
                onGrade(g)
              }}
              className={`flex min-h-16 flex-col items-center justify-center rounded-2xl font-semibold active:scale-95 ${cls}`}
            >
              <span>{label}</span>
              <span className="text-xs font-normal opacity-75">{intervals[g] ?? ''}</span>
            </button>
          ))}
        </div>
      )}
    </Card>
  )
}

function MicCheck({ target }: { target: string }) {
  const [state, setState] = useState<'idle' | 'listening' | 'done' | 'error'>('idle')
  const [heard, setHeard] = useState('')
  const [pct, setPct] = useState(0)
  const stopRef = useRef<() => void>(() => {})

  const start = async () => {
    setState('listening')
    const l = listen('ro-RO')
    stopRef.current = l.stop
    try {
      const alts = await l.result
      if (!alts.length) throw new Error('nothing heard')
      const best = alts.reduce((a, b) => (score(target, b) > score(target, a) ? b : a))
      setHeard(best)
      setPct(Math.round(score(target, best) * 100))
      setState('done')
    } catch {
      setState('error')
    }
  }

  return (
    <div className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-800/60">
      {state === 'listening' ? (
        <button onClick={() => stopRef.current()} className="flex min-h-10 w-full items-center justify-center gap-2 font-semibold text-flag-red">
          <span className="size-2.5 animate-ping rounded-full bg-flag-red" /> Listening… tap to stop
        </button>
      ) : (
        <button onClick={start} className="flex min-h-10 w-full items-center justify-center gap-2 font-semibold text-flag-blue dark:text-blue-300">
          <MicIcon className="size-5" /> {state === 'idle' ? 'Check my pronunciation (beta)' : 'Try again'}
        </button>
      )}
      {state === 'done' && (
        <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-300">
          Heard: <i lang="ro">“{heard}”</i> ·{' '}
          <b className={pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-flag-red'}>{pct}% match</b>
        </p>
      )}
      {state === 'error' && (
        <p className="mt-2 text-center text-sm text-zinc-500">
          Speech recognition didn't work here. That's common in Home Screen apps on iPhone. Just say it out loud and rate yourself.
        </p>
      )}
    </div>
  )
}
