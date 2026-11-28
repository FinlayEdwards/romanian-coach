import { useEffect, useRef, useState } from 'react'
import { PACKS } from '../data/phrases'
import { exportBackup, importBackup, resetAll } from '../lib/db'
import { hasRecognition } from '../lib/recognition'
import { onVoicesChanged, voicesFor } from '../lib/speech'
import { stats, type Stats } from '../lib/srs'
import { Button, Card, Segmented, useSettings, useVoice } from './ui'

export function Me() {
  const { settings, update } = useSettings()
  const voice = useVoice()
  const [s, setS] = useState<Stats | null>(null)
  const [, force] = useState(0)
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    stats().then(setS)
    return onVoicesChanged(() => force((n) => n + 1))
  }, [])

  const roVoices = voicesFor('ro')
  const enVoices = voicesFor('en')
  const total = PACKS.reduce((n, p) => n + p.phrases.length, 0)

  const doExport = async () => {
    const json = await exportBackup()
    const file = new File([json], `romanian-coach-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' })
    // iOS: the share sheet lets you save to Files / iCloud Drive.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Romanian Coach backup' })
        return
      } catch {
        /* cancelled: fall through to download */
      }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = file.name
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const doImport = async (f: File) => {
    try {
      await importBackup(await f.text())
      setMsg('Backup restored. Reloading…')
      setTimeout(() => location.reload(), 800)
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  return (
    <div className="space-y-5">
      <header className="pt-2">
        <h1 className="text-3xl font-bold text-ink dark:text-white">Progress & settings</h1>
      </header>

      <Card>
        <div className="grid grid-cols-2 gap-4">
          <Big value={s?.learned ?? 0} label={`of ${total} phrases started`} />
          <Big value={s?.mature ?? 0} label="phrases solid (3+ weeks)" />
          <Big value={s?.streak ?? 0} label="day streak 🔥" />
          <Big value={s?.dueTomorrow ?? 0} label="reviews due by tomorrow" />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-ink dark:text-white">About you</h2>
        <Field label="Your name">
          <input className={INPUT} value={settings.name} onChange={(e) => update({ name: e.target.value })} />
        </Field>
        <Field label="I am">
          <Segmented value={settings.myGender} onChange={(v) => update({ myGender: v })} options={[{ value: 'm', label: 'Male' }, { value: 'f', label: 'Female' }]} />
        </Field>
        <Field label="Partner's name">
          <input className={INPUT} value={settings.partner} onChange={(e) => update({ partner: e.target.value })} />
        </Field>
        <Field label="My partner is">
          <Segmented value={settings.partnerGender} onChange={(v) => update({ partnerGender: v })} options={[{ value: 'm', label: 'Male' }, { value: 'f', label: 'Female' }]} />
        </Field>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Romanian adjectives change with gender, so phrases adapt to you both.</p>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-ink dark:text-white">Learning</h2>
        <Field label="New phrases per day">
          <Segmented value={settings.newPerDay} onChange={(v) => update({ newPerDay: v })} options={[5, 8, 12, 20].map((n) => ({ value: n, label: String(n) }))} />
        </Field>
        <Field label="Hands-free answer pause">
          <Segmented value={settings.pause} onChange={(v) => update({ pause: v })} options={[3, 4, 6, 8].map((n) => ({ value: n, label: `${n}s` }))} />
        </Field>
        <Toggle label="Auto-play Romanian audio" checked={settings.autoPlay} onChange={(v) => update({ autoPlay: v })} />
        {hasRecognition && <Toggle label="Show pronunciation check (beta)" checked={settings.mic} onChange={(v) => update({ mic: v })} />}
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-ink dark:text-white">Voice</h2>
        {roVoices.length === 0 ? (
          <p className="rounded-2xl bg-flag-red/10 p-3 text-sm text-ink dark:text-zinc-200">
            No Romanian voice found. On iPhone go to <b>Settings → Accessibility → Spoken Content → Voices → Romanian</b>, download <b>Ioana</b>, then reopen the app.
          </p>
        ) : (
          <Field label="Romanian voice">
            <select className={INPUT} value={settings.roVoice ?? ''} onChange={(e) => update({ roVoice: e.target.value || null })}>
              <option value="">Automatic</option>
              {roVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {enVoices.length > 1 && (
          <Field label="English voice (hands-free prompts)">
            <select className={INPUT} value={settings.enVoice ?? ''} onChange={(e) => update({ enVoice: e.target.value || null })}>
              <option value="">Automatic</option>
              {enVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label={`Speed: ${settings.rate.toFixed(2)}×`}>
          <input type="range" min={0.5} max={1.2} step={0.05} value={settings.rate} onChange={(e) => update({ rate: Number(e.target.value) })} className="w-full accent-flag-blue" />
        </Field>
        <Button variant="secondary" className="w-full" onClick={() => voice.ro('Bună! Mă bucur să te cunosc.')}>
          🔊 Test voice
        </Button>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">If you hear nothing, check that the iPhone's silent switch is off.</p>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold text-ink dark:text-white">Backup</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">Your progress is stored only on this phone. Export a backup now and then.</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={doExport}>
            Export
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            Import
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
        />
        {msg && <p className="text-sm text-zinc-600 dark:text-zinc-300">{msg}</p>}
        <Button
          variant="ghost"
          className="w-full !text-flag-red"
          onClick={async () => {
            if (confirm('Erase all progress and settings? This cannot be undone.')) {
              await resetAll()
              location.reload()
            }
          }}
        >
          Reset all progress
        </Button>
      </Card>
    </div>
  )
}

const INPUT = 'min-h-12 w-full rounded-2xl border border-line bg-white px-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-800 dark:text-white'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{label}</span>
      {children}
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3">
      <span className="text-ink dark:text-zinc-100">{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-6 accent-flag-blue" />
    </label>
  )
}

function Big({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="text-3xl font-bold tabular-nums text-ink dark:text-white">{value}</div>
      <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
    </div>
  )
}
