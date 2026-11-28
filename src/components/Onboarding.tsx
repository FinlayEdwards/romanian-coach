import { useState } from 'react'
import { requestPersistence } from '../lib/db'
import { voicesFor } from '../lib/speech'
import { Button, Card, Segmented, useSettings, useVoice } from './ui'

export function Onboarding() {
  const { settings, update } = useSettings()
  const voice = useVoice()
  const [step, setStep] = useState(0)
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="flex h-2 overflow-hidden rounded-full">
        <span className="flex-1 bg-flag-blue" />
        <span className="flex-1 bg-flag-yellow" />
        <span className="flex-1 bg-flag-red" />
      </div>

      {step === 0 && (
        <Card className="space-y-4">
          <h1 className="text-3xl font-bold text-ink dark:text-white">Bun venit! 👋</h1>
          <p className="text-zinc-600 dark:text-zinc-300">
            Welcome! This app teaches you to <b>speak</b> Romanian. You learn real phrases, say them out loud, and the app brings each one back just before you would forget it.
          </p>
          <p className="text-zinc-600 dark:text-zinc-300">Ten to fifteen minutes a day is enough to make real progress.</p>
          {!standalone && (
            <p className="rounded-2xl bg-flag-yellow/20 p-3 text-sm text-ink dark:text-zinc-200">
              📲 <b>Install it:</b> in Safari tap <b>Share</b>, then <b>Add to Home Screen</b>. It will then work offline like a normal app.
            </p>
          )}
          <Button className="w-full" onClick={() => setStep(1)}>
            Let's start
          </Button>
        </Card>
      )}

      {step === 1 && (
        <Card className="space-y-4">
          <h2 className="text-2xl font-bold text-ink dark:text-white">A bit about you</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Romanian adjectives change with gender, so phrases are tailored to you and your partner.</p>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Your first name</span>
            <input className={INPUT} value={settings.name} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <div className="space-y-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">I am</span>
            <Segmented value={settings.myGender} onChange={(v) => update({ myGender: v })} options={[{ value: 'm', label: 'Male' }, { value: 'f', label: 'Female' }]} />
          </div>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Your partner's first name</span>
            <input className={INPUT} value={settings.partner} onChange={(e) => update({ partner: e.target.value })} />
          </label>
          <div className="space-y-1.5">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">My partner is</span>
            <Segmented value={settings.partnerGender} onChange={(v) => update({ partnerGender: v })} options={[{ value: 'm', label: 'Male' }, { value: 'f', label: 'Female' }]} />
          </div>
          <Button className="w-full" disabled={!settings.name.trim() || !settings.partner.trim()} onClick={() => setStep(2)}>
            Next
          </Button>
        </Card>
      )}

      {step === 2 && (
        <Card className="space-y-4">
          <h2 className="text-2xl font-bold text-ink dark:text-white">Sound check 🔊</h2>
          <p className="text-zinc-600 dark:text-zinc-300">Make sure the silent switch is off, then tap the button.</p>
          <Button variant="secondary" className="w-full" onClick={() => voice.ro(`Bună${settings.name ? `, ${settings.name}` : ''}! Bine ai venit.`)}>
            Play “Bună{settings.name ? `, ${settings.name}` : ''}! Bine ai venit.”
          </Button>
          {voicesFor('ro').length === 0 && (
            <p className="rounded-2xl bg-flag-red/10 p-3 text-sm text-ink dark:text-zinc-200">
              No Romanian voice was found yet. On iPhone: <b>Settings → Accessibility → Spoken Content → Voices → Romanian</b>, then download <b>Ioana</b> (the Enhanced version sounds best).
            </p>
          )}
          <Button
            className="w-full"
            onClick={() => {
              requestPersistence()
              update({ onboarded: true })
            }}
          >
            Start learning
          </Button>
        </Card>
      )}
    </div>
  )
}

const INPUT = 'min-h-12 w-full rounded-2xl border border-line bg-white px-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-800 dark:text-white'
