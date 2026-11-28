/**
 * Thin promise wrapper around the Web Speech API (speechSynthesis).
 * iOS ships a Romanian voice ("Ioana"); enhanced versions can be downloaded in
 * Settings → Accessibility → Spoken Content → Voices → Romanian.
 */

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' ? window.speechSynthesis : undefined

let voices: SpeechSynthesisVoice[] = []
const listeners = new Set<() => void>()

function loadVoices() {
  if (!synth) return
  voices = synth.getVoices()
  listeners.forEach((l) => l())
}
if (synth) {
  loadVoices()
  synth.addEventListener?.('voiceschanged', loadVoices)
}

export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function voicesFor(lang: 'ro' | 'en'): SpeechSynthesisVoice[] {
  return voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang))
}

function chooseVoice(lang: 'ro' | 'en', preferred: string | null): SpeechSynthesisVoice | undefined {
  const list = voicesFor(lang)
  if (preferred) {
    const v = list.find((x) => x.voiceURI === preferred)
    if (v) return v
  }
  if (lang === 'en') {
    return list.find((v) => v.lang === 'en-GB') ?? list.find((v) => v.lang === 'en-US') ?? list[0]
  }
  // Prefer enhanced/premium voices when installed.
  return list.find((v) => /enhanced|premium/i.test(v.name)) ?? list[0]
}

export const hasSpeech = !!synth

// Safari can garbage-collect utterances mid-speech, dropping onend. Keep refs.
const live = new Set<SpeechSynthesisUtterance>()
let token = 0

export interface SpeakOpts {
  lang: 'ro' | 'en'
  rate?: number
  voice?: string | null
}

export function stop() {
  token++
  synth?.cancel()
}

export function speak(text: string, opts: SpeakOpts): Promise<void> {
  if (!synth) return Promise.resolve()
  const my = ++token
  synth.cancel()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    const v = chooseVoice(opts.lang, opts.voice ?? null)
    if (v) u.voice = v
    u.lang = v?.lang ?? (opts.lang === 'ro' ? 'ro-RO' : 'en-GB')
    u.rate = opts.rate ?? 1
    live.add(u)
    let done = false
    const finish = () => {
      if (done) return
      done = true
      live.delete(u)
      clearTimeout(timer)
      resolve()
    }
    u.onend = finish
    u.onerror = finish
    // Fallback in case onend never fires (known iOS quirk).
    const est = 1500 + (text.length * 110) / (u.rate || 1)
    const timer = setTimeout(finish, est)
    if (my !== token) return finish()
    synth.speak(u)
  })
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
