import { DefaultScheduler, Rating, State, type Grade } from 'ts-fsrs'
import { PACKS, PHRASES, PHRASE_BY_ID, type Phrase } from '../data/phrases'
import { db, type CardKind, type CardRow } from './db'
import type { Settings } from './settings'

export { Rating }
export type { Grade }

const createScheduler = () =>
  DefaultScheduler({
    version: 'FSRS-7',
    desiredRetention: 0.9,
    enableShortTerm: true,
    learningSteps: ['1m', '10m'],
    relearningSteps: ['10m'],
    enableFuzz: true,
    allowModelOverride: false,
    maximumInterval: 365,
  })

export type Scheduler = Awaited<ReturnType<typeof createScheduler>>
let schedulerP: Promise<Scheduler> | null = null

function scheduler(): Promise<Scheduler> {
  schedulerP ??= createScheduler()
  return schedulerP
}

/** Cards due within this window are shown early once nothing else is left. */
const LOOKAHEAD_MS = 20 * 60 * 1000
/** Listening cards start a day after a phrase is introduced. */
const LISTEN_DELAY_MS = 20 * 60 * 60 * 1000
/** First speaking quiz comes shortly after the intro, so new phrases interleave. */
const SPEAK_DELAY_MS = 60 * 1000

export function startOfToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export async function introduce(phraseId: string): Promise<void> {
  const s = await scheduler()
  const now = new Date()
  const rows: CardRow[] = (['speak', 'listen'] as CardKind[]).map((kind) => {
    const fsrs = s.newCard({ now })
    const dueAt = new Date(now.getTime() + (kind === 'listen' ? LISTEN_DELAY_MS : SPEAK_DELAY_MS))
    return { id: `${phraseId}:${kind}`, phraseId, kind, introducedAt: now, dueAt, fsrs: { ...fsrs, dueAt } }
  })
  await db.cards.bulkPut(rows)
}

export async function review(cardId: string, grade: Grade): Promise<CardRow> {
  const s = await scheduler()
  const row = await db.cards.get(cardId)
  if (!row) throw new Error(`Unknown card ${cardId}`)
  const now = new Date()
  const result = s.review({ card: row.fsrs, grade, now })
  const next: CardRow = { ...row, fsrs: result.card, dueAt: result.card.dueAt }
  await db.transaction('rw', db.cards, db.reviews, async () => {
    await db.cards.put(next)
    await db.reviews.add({ cardId, grade, at: now })
  })
  return next
}

/** Human-readable interval previews for each grade, e.g. { 1: '1m', 3: '10m' }. */
export async function previewIntervals(cardId: string): Promise<Record<number, string>> {
  const s = await scheduler()
  const row = await db.cards.get(cardId)
  if (!row) return {}
  const now = new Date()
  const out: Record<number, string> = {}
  for (const p of s.preview({ card: row.fsrs, now })) out[p.grade] = formatIn(p.card.dueAt.getTime() - now.getTime())
  return out
}

export function formatIn(ms: number): string {
  const m = Math.max(1, Math.round(ms / 60000))
  if (m < 60) return `${m}m`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.round(h / 24)
  if (d < 31) return `${d}d`
  const mo = Math.round(d / 30)
  return mo < 12 ? `${mo}mo` : `${Math.round(d / 365)}y`
}

export type NextItem =
  | { type: 'review'; row: CardRow; phrase: Phrase }
  | { type: 'new'; phrase: Phrase }
  | null

/**
 * Default learning order: take a few phrases from each pack in turn, so early
 * lessons mix greetings, lifelines, family and love phrases.
 */
const CHUNK = 3
const DEFAULT_ORDER: Phrase[] = (() => {
  const queues = PACKS.filter((p) => p.id !== 'numbers').map((p) => PHRASES.filter((x) => x.packId === p.id))
  const out: Phrase[] = []
  while (queues.some((q) => q.length)) for (const q of queues) out.push(...q.splice(0, CHUNK))
  return [...out, ...PHRASES.filter((x) => x.packId === 'numbers')]
})()

export async function unintroduced(settings: Settings): Promise<Phrase[]> {
  const known = new Set((await db.cards.where('kind').equals('speak').primaryKeys()).map((k) => k.split(':')[0]))
  const rest = DEFAULT_ORDER.filter((p) => !known.has(p.id))
  if (!settings.focus) return rest
  return [...rest.filter((p) => p.packId === settings.focus), ...rest.filter((p) => p.packId !== settings.focus)]
}

export async function introducedToday(): Promise<number> {
  return db.cards.where('introducedAt').aboveOrEqual(startOfToday()).filter((c) => c.kind === 'speak').count()
}

/**
 * Pick what to show next: due reviews first, then a new phrase (within the
 * daily limit plus any `bonus`), then learning cards due soon.
 */
export async function nextItem(settings: Settings, bonus: number, avoidId?: string): Promise<NextItem> {
  const now = Date.now()
  const pickFrom = (rows: CardRow[]) => rows.find((r) => r.id !== avoidId) ?? rows[0]
  const withPhrase = (row: CardRow | undefined): NextItem => {
    if (!row) return null
    const phrase = PHRASE_BY_ID.get(row.phraseId)
    return phrase ? { type: 'review', row, phrase } : null
  }

  const due = (await db.cards.where('dueAt').belowOrEqual(new Date(now)).sortBy('dueAt')).filter((r) =>
    PHRASE_BY_ID.has(r.phraseId),
  )
  if (due.length) return withPhrase(pickFrom(due))

  if ((await introducedToday()) < settings.newPerDay + bonus) {
    const [phrase] = await unintroduced(settings)
    if (phrase) return { type: 'new', phrase }
  }

  const soon = (await db.cards.where('dueAt').belowOrEqual(new Date(now + LOOKAHEAD_MS)).sortBy('dueAt')).filter(
    (r) => r.fsrs.state !== State.Review && PHRASE_BY_ID.has(r.phraseId),
  )
  return withPhrase(pickFrom(soon))
}

export interface Stats {
  learned: number
  mature: number
  dueNow: number
  dueTomorrow: number
  reviewsToday: number
  newToday: number
  streak: number
  byPack: Record<string, number>
}

export async function stats(): Promise<Stats> {
  const cards = await db.cards.toArray()
  const now = Date.now()
  const tomorrowEnd = startOfToday().getTime() + 2 * 86400000
  const speak = cards.filter((c) => c.kind === 'speak')
  const byPack: Record<string, number> = {}
  for (const c of speak) {
    const p = PHRASE_BY_ID.get(c.phraseId)
    if (p) byPack[p.packId] = (byPack[p.packId] ?? 0) + 1
  }
  const reviews = await db.reviews.orderBy('at').reverse().toArray()
  const today = startOfToday().getTime()
  const days = new Set(reviews.map((r) => dayKey(r.at)))
  let streak = 0
  const d = new Date(today)
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1) // today not done yet: streak still alive
  while (days.has(dayKey(d))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return {
    learned: speak.length,
    mature: speak.filter((c) => c.fsrs.state === State.Review && c.fsrs.scheduledDays >= 21).length,
    dueNow: cards.filter((c) => c.dueAt.getTime() <= now).length,
    dueTomorrow: cards.filter((c) => c.dueAt.getTime() > now && c.dueAt.getTime() < tomorrowEnd).length,
    reviewsToday: reviews.filter((r) => r.at.getTime() >= today).length,
    newToday: speak.filter((c) => c.introducedAt.getTime() >= today).length,
    streak,
    byPack,
  }
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}
