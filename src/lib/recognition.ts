/**
 * Optional speech recognition. Support for Romanian inside an iOS Home Screen
 * app is unreliable, so everything here degrades gracefully and the app never
 * depends on it.
 */

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

type Ctor = new () => RecognitionLike

function getCtor(): Ctor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export const hasRecognition = !!getCtor()

export interface Listening {
  result: Promise<string[]>
  stop: () => void
}

export function listen(lang = 'ro-RO'): Listening {
  const C = getCtor()
  if (!C) return { result: Promise.reject(new Error('unsupported')), stop: () => {} }
  const r = new C()
  r.lang = lang
  r.interimResults = false
  r.maxAlternatives = 5
  r.continuous = false
  const result = new Promise<string[]>((resolve, reject) => {
    let got: string[] = []
    r.onresult = (e) => {
      got = []
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        for (let j = 0; j < res.length; j++) got.push(res[j].transcript)
      }
    }
    r.onerror = (e) => reject(new Error(e.error))
    r.onend = () => resolve(got)
  })
  try {
    r.start()
  } catch (err) {
    return { result: Promise.reject(err), stop: () => {} }
  }
  return { result, stop: () => r.stop() }
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Fraction of target words found in the transcript (order-insensitive). */
export function score(target: string, heard: string): number {
  const t = normalize(target).split(' ').filter(Boolean)
  const h = new Set(normalize(heard).split(' ').filter(Boolean))
  if (!t.length) return 0
  return t.filter((w) => h.has(w)).length / t.length
}
