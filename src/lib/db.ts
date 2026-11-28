import Dexie, { type EntityTable } from 'dexie'
import type { Scheduler } from './srs'
import { DEFAULT_SETTINGS, type Settings } from './settings'

/** The card shape the scheduler produces and accepts. */
export type FsrsCard = ReturnType<Scheduler['review']>['card']

export type CardKind = 'speak' | 'listen'

export interface CardRow {
  /** `${phraseId}:${kind}` */
  id: string
  phraseId: string
  kind: CardKind
  dueAt: Date
  introducedAt: Date
  fsrs: FsrsCard
}

export interface ReviewRow {
  id?: number
  cardId: string
  grade: number
  at: Date
}

interface KV {
  key: string
  value: unknown
}

export const db = new Dexie('romanian-coach') as Dexie & {
  cards: EntityTable<CardRow, 'id'>
  reviews: EntityTable<ReviewRow, 'id'>
  kv: EntityTable<KV, 'key'>
}

db.version(1).stores({
  cards: 'id, phraseId, kind, dueAt, introducedAt',
  reviews: '++id, cardId, at',
  kv: 'key',
})

export async function loadSettings(): Promise<Settings> {
  const row = await db.kv.get('settings')
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<Settings>) ?? {}) }
}

export async function saveSettings(s: Settings): Promise<void> {
  await db.kv.put({ key: 'settings', value: s })
}

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}

// ---------- Backup / restore ----------

const DATE_KEYS = new Set(['dueAt', 'introducedAt', 'at', 'lastReviewAt'])

function revive(_k: string, v: unknown) {
  return typeof v === 'string' && DATE_KEYS.has(_k) && /^\d{4}-\d\d-\d\dT/.test(v) ? new Date(v) : v
}

export async function exportBackup(): Promise<string> {
  const [cards, reviews, kv] = await Promise.all([db.cards.toArray(), db.reviews.toArray(), db.kv.toArray()])
  return JSON.stringify({ app: 'romanian-coach', version: 1, exportedAt: new Date(), cards, reviews, kv })
}

export async function importBackup(json: string): Promise<void> {
  const data = JSON.parse(json, revive)
  if (data?.app !== 'romanian-coach') throw new Error('This file is not a Romanian Coach backup.')
  await db.transaction('rw', db.cards, db.reviews, db.kv, async () => {
    await Promise.all([db.cards.clear(), db.reviews.clear(), db.kv.clear()])
    await db.cards.bulkPut(data.cards)
    await db.reviews.bulkPut(data.reviews)
    await db.kv.bulkPut(data.kv)
  })
}

export async function resetAll(): Promise<void> {
  await db.transaction('rw', db.cards, db.reviews, db.kv, async () => {
    await Promise.all([db.cards.clear(), db.reviews.clear(), db.kv.clear()])
  })
}
