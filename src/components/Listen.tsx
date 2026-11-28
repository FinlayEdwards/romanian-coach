import { useEffect, useRef, useState } from 'react'
import { PACKS, PHRASES, PHRASE_BY_ID, type Phrase } from '../data/phrases'
import { db } from '../lib/db'
import { resolve, type ResolvedPhrase } from '../lib/settings'
import { wait } from '../lib/speech'
import { Button, Card, Segmented, useSettings, useVoice } from './ui'

type Mode = 'quiz' | 'immerse'

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export function Listen() {
  const { settings } = useSettings()
  const voice = useVoice()
  const [source, setSource] = useState<string>('mine')
  const [mode, setMode] = useState<Mode>('quiz')
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState<ResolvedPhrase | null>(null)
  const [stage, setStage] = useState<'en' | 'pause' | 'ro' | ''>('')
  const [mine, setMine] = useState<Phrase[]>([])
  const run = useRef(0)

  useEffect(() => {
    db.cards
      .where('kind')
      .equals('speak')
      .toArray()
      .then((rows) => setMine(rows.map((r) => PHRASE_BY_ID.get(r.phraseId)).filter((p): p is Phrase => !!p)))
    return () => {
      run.current++
      voice.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pool = source === 'mine' ? mine : PHRASES.filter((p) => p.packId === source)

  const start = async () => {
    if (!pool.length) return
    const my = ++run.current
    setPlaying(true)
    const alive = () => run.current === my
    while (alive()) {
      for (const ph of shuffle(pool)) {
        if (!alive()) break
        const p = resolve(ph, settings)
        setCurrent(p)
        setStage('en')
        await voice.en(p.en)
        if (!alive()) break
        if (mode === 'quiz') {
          setStage('pause')
          await wait(settings.pause * 1000)
        } else {
          await wait(800)
        }
        if (!alive()) break
        setStage('ro')
        await voice.ro(p.ro)
        if (!alive()) break
        await wait(700)
        if (!alive()) break
        await voice.ro(p.ro, mode === 'immerse')
        if (!alive()) break
        await wait(1500)
      }
    }
  }

  const stopAll = () => {
    run.current++
    voice.stop()
    setPlaying(false)
    setStage('')
  }

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <h1 className="text-3xl font-bold text-ink dark:text-white">Hands-free</h1>
        <p className="text-zinc-600 dark:text-zinc-300">Practise while you walk, cook or commute.</p>
      </header>

      {!playing ? (
        <Card className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-ink dark:text-white">Mode</label>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'quiz', label: 'Speaking quiz' },
                { value: 'immerse', label: 'Just listen' },
              ]}
            />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {mode === 'quiz'
                ? `Hear the English, say the Romanian out loud in the ${settings.pause}s gap, then hear the answer twice.`
                : 'Hear the English, then the Romanian at normal speed and again slowly. Shadow along, no screen needed.'}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="src" className="text-sm font-semibold text-ink dark:text-white">
              Phrases
            </label>
            <select
              id="src"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="min-h-12 w-full rounded-2xl border border-line bg-white px-3 text-base dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            >
              <option value="mine">Phrases I've started ({mine.length})</option>
              {PACKS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.icon} {p.title}
                </option>
              ))}
            </select>
          </div>

          <Button className="w-full text-lg" disabled={!pool.length} onClick={start}>
            ▶ Start
          </Button>
          {!pool.length && <p className="text-center text-sm text-zinc-500">Learn a few phrases first, or pick a pack.</p>}
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Tip: iPhone pauses web audio when the screen locks. Keep the screen on, and turn on silent-mode audio if you hear nothing.
          </p>
        </Card>
      ) : (
        <Card className="flex min-h-[22rem] flex-col items-center justify-center gap-6 text-center">
          {current && (
            <>
              <p className={`text-xl transition-opacity ${stage === 'en' || mode === 'immerse' || stage === 'ro' ? 'opacity-100' : 'opacity-60'} text-zinc-600 dark:text-zinc-300`}>
                {current.en}
              </p>
              <div className="h-20">
                {stage === 'pause' && <p className="animate-pulse text-lg font-semibold text-flag-blue dark:text-blue-300">🗣️ Your turn…</p>}
                {stage === 'ro' && (
                  <>
                    <p className="text-3xl font-bold text-ink dark:text-white" lang="ro">
                      {current.ro}
                    </p>
                    <p className="font-medium tracking-wide text-flag-blue dark:text-blue-300">{current.pron}</p>
                  </>
                )}
              </div>
            </>
          )}
          <Button variant="secondary" className="w-40" onClick={stopAll}>
            ■ Stop
          </Button>
        </Card>
      )}
    </div>
  )
}
