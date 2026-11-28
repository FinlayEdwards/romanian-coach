import { useCallback, useEffect, useState } from 'react'
import { Listen } from './components/Listen'
import { Me } from './components/Me'
import { Onboarding } from './components/Onboarding'
import { Phrases } from './components/Phrases'
import { Practice } from './components/Practice'
import { SettingsContext } from './components/ui'
import { loadSettings, saveSettings } from './lib/db'
import type { Settings } from './lib/settings'

type Tab = 'learn' | 'listen' | 'phrases' | 'me'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'learn', label: 'Learn', icon: 'M12 3l9 5-9 5-9-5 9-5zM5 10.5V16c0 1.5 3 3 7 3s7-1.5 7-3v-5.5' },
  { id: 'listen', label: 'Hands-free', icon: 'M3 14v-2a9 9 0 0 1 18 0v2M21 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2zM3 15a2 2 0 0 0 2 2h1v-5H5a2 2 0 0 0-2 2z' },
  { id: 'phrases', label: 'Phrases', icon: 'M4 5h16M4 10h16M4 15h10M4 20h7' },
  { id: 'me', label: 'Me', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
]

export default function App() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [tab, setTab] = useState<Tab>('learn')

  useEffect(() => {
    loadSettings().then(setSettings)
  }, [])

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  if (!settings) return null

  return (
    <SettingsContext.Provider value={{ settings, update }}>
      {!settings.onboarded ? (
        <Onboarding />
      ) : (
        <div className="mx-auto min-h-dvh max-w-xl">
          <main className="px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
            {tab === 'learn' && <Practice />}
            {tab === 'listen' && <Listen />}
            {tab === 'phrases' && <Phrases />}
            {tab === 'me' && <Me />}
          </main>
          <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/90">
            <div className="mx-auto flex max-w-xl">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                    tab === t.id ? 'text-flag-blue dark:text-blue-300' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={t.icon} />
                  </svg>
                  {t.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}
    </SettingsContext.Provider>
  )
}
