import type { Phrase, V } from '../data/phrases'

export type Gender = 'm' | 'f'

export interface Settings {
  onboarded: boolean
  name: string
  partner: string
  myGender: Gender
  partnerGender: Gender
  newPerDay: number
  /** Speech rate for normal Romanian playback (slow mode uses ~60% of it). */
  rate: number
  roVoice: string | null
  enVoice: string | null
  autoPlay: boolean
  mic: boolean
  /** Seconds of silence in hands-free mode for you to answer. */
  pause: number
  /** Pack to pull new phrases from first. */
  focus: string | null
}

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  name: '',
  partner: '',
  myGender: 'm',
  partnerGender: 'f',
  newPerDay: 8,
  rate: 0.85,
  roVoice: null,
  enVoice: null,
  autoPlay: true,
  mic: true,
  pause: 4,
  focus: null,
}

function pick<T>(v: V<T>, key: Gender): T {
  if (v && typeof v === 'object' && 'm' in (v as object) && 'f' in (v as object)) {
    return (v as { m: T; f: T })[key]
  }
  return v as T
}

function fill(s: string, st: Settings): string {
  return s.replaceAll('{name}', st.name || 'Alex').replaceAll('{partner}', st.partner || 'Ioana')
}

export interface ResolvedPhrase {
  id: string
  packId: string
  ro: string
  en: string
  pron: string
  words: { ro: string; en: string }[]
  note?: string
  register?: 'formal' | 'casual'
}

export function resolve(p: Phrase, st: Settings): ResolvedPhrase {
  const key: Gender = p.vary === 'partner' ? st.partnerGender : st.myGender
  const words = p.words
    ? fill(pick(p.words, key), st)
        .split('|')
        .map((w) => {
          const [ro, en] = w.split('=')
          return { ro: ro.trim(), en: (en ?? '').trim() }
        })
    : []
  return {
    id: p.id,
    packId: p.packId,
    ro: fill(pick(p.ro, key), st),
    en: fill(pick(p.en, key), st),
    pron: fill(pick(p.pron, key), st),
    words,
    note: p.note,
    register: p.register,
  }
}
