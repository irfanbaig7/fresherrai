import { useSyncExternalStore } from 'react'
import { FiMoon, FiSun } from 'react-icons/fi'
import ToolHeader from '../components/ToolHeader'
import { getTheme, setTheme, subscribeToTheme } from '../utils/theme'

export default function Settings() {
    const dark = useSyncExternalStore(subscribeToTheme, getTheme) === 'dark'
    const Icon = dark ? FiMoon : FiSun

    return (
        <div className="fai-tool min-h-dvh">
            <ToolHeader title="Settings" />
            <main className="mx-auto max-w-3xl px-4 py-6 sm:px-7 sm:py-10">
                <h1 className="text-[clamp(2rem,5vw,3rem)] font-extrabold leading-tight">Appearance</h1>
                <section aria-labelledby="settings-theme" className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-4 sm:gap-4 sm:p-6">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--fai-accent-soft)] text-xl text-[var(--fai-accent)]"><Icon aria-hidden /></span>
                    <div className="min-w-[10rem] flex-1">
                        <h2 id="settings-theme" className="text-lg font-extrabold">Dark mode</h2>
                        <p id="settings-theme-description" className="mt-1 text-sm text-[var(--fai-muted)]">Applies across {brandName} on this browser.</p>
                    </div>
                    <button type="button" role="switch" aria-labelledby="settings-theme" aria-describedby="settings-theme-description"
                        aria-checked={dark} onClick={() => setTheme(dark ? 'light' : 'dark')}
                        className={`ml-auto flex h-11 w-18 shrink-0 items-center rounded-full border p-1.5 ${dark ? 'justify-end border-[var(--fai-action)] bg-[var(--fai-action)]' : 'justify-start border-[var(--fai-field-border)] bg-[var(--fai-field)]'}`}>
                        <span aria-hidden className={`grid size-7 place-items-center rounded-full ${dark ? 'bg-[var(--fai-on-action)] text-[var(--fai-action)]' : 'bg-[var(--fai-surface)] text-[var(--fai-ink)] shadow-sm'}`}><Icon /></span>
                    </button>
                </section>
            </main>
        </div>
    )
}
import { brandName } from '../utils/brand'
