import { useState } from 'react'
import { FiArrowDown, FiArrowRight, FiCheckCircle, FiFileText, FiMap, FiMessageSquare } from 'react-icons/fi'
import BrandMark from '../components/BrandMark'
import LoginModel from '../components/LoginModel'
import { brandName } from '../utils/brand'

const features = [
    { icon: FiMessageSquare, title: 'Mock interviews', detail: 'Practice technical or behavioral questions, get feedback on each answer, and review a scored report.' },
    { icon: FiFileText, title: 'Resume tools', detail: 'Build a resume, or upload your PDF to get an ATS score and specific improvements.' },
    { icon: FiMap, title: 'Learning roadmaps', detail: 'Choose a role and get a step-by-step learning plan with resources for each topic.' },
    { icon: FiMessageSquare, title: 'AI career coaching', detail: 'Compare your experience to a job posting or get feedback on a behavioral answer using the STAR format.' },
]

function Home({ setUser, retrySession }) {
    const [showLogin, setShowLogin] = useState(false)
    const openLogin = () => setShowLogin(true)

    return (
        <div className="min-h-dvh bg-[var(--fai-canvas)] text-[var(--fai-ink)]">
            <header className="border-b border-[var(--fai-line)] bg-[var(--fai-surface)] shadow-[0_4px_12px_var(--clay-drop)]">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-8">
                    <a href="/" className="inline-flex items-center gap-2 text-lg font-bold tracking-tight">
                        <BrandMark className="clay-button size-9 shrink-0" /> {brandName}
                    </a>
                    <div className="flex shrink-0 items-center gap-2">
                        <button type="button" onClick={openLogin} disabled={Boolean(retrySession)} className="clay-button min-h-11 border border-[var(--fai-line)] bg-[var(--fai-surface)] px-4 py-2 text-sm font-bold hover:border-[var(--fai-accent)] disabled:opacity-50">Log in</button>
                    </div>
                </div>
            </header>
            <main>
                {retrySession && <div role="status" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-5 pt-4 text-sm text-[var(--fai-muted)] sm:px-8">
                    <span>Sign-in is temporarily unavailable.</span>
                    <button type="button" onClick={retrySession} className="min-h-11 font-bold text-[var(--fai-accent)] underline">Try again</button>
                </div>}
                <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-20">
                    <div>
                        <h1 className="max-w-[13ch] text-[clamp(2.5rem,5.5vw,4.9rem)] font-extrabold leading-[1.04] tracking-[-0.05em] ">Prepare for your next job interview</h1>
                        <p className="mt-5 max-w-md text-base leading-7 text-[var(--fai-muted)]">Practice with role-specific questions, improve your resume, and know what to work on next.</p>
                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <button type="button" onClick={openLogin} disabled={Boolean(retrySession)} className="clay-button inline-flex items-center gap-2 bg-[var(--fai-action)] px-5 py-3 text-sm font-bold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:opacity-50">
                                Start practicing <FiArrowRight aria-hidden />
                            </button>
                            <a href="#tools" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--fai-accent)] underline underline-offset-4">Explore tools <FiArrowDown aria-hidden /></a>
                        </div>
                    </div>
                    <aside className="clay-panel clay-stage min-w-0 p-5 sm:p-7" aria-labelledby="preview-heading">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 id="preview-heading" className="text-base font-semibold">Interview preview</h2>
                            <span className="clay-chip bg-[var(--fai-surface)] px-3 py-1 text-xs font-bold text-[var(--fai-accent)]">Technical · Example</span>
                        </div>
                        <div className="clay-panel mt-5 p-4 sm:p-5">
                            <p className="text-sm text-[var(--fai-muted)]">Frontend Engineer</p>
                            <p className="mt-2 text-lg font-semibold leading-snug">A search page lags while you type. How would you find the cause?</p>
                            <div className="clay-well mt-4 h-2.5 rounded-full" aria-hidden><div className="h-full w-1/3 rounded-full bg-[var(--fai-action)]" /></div>
                        </div>
                        <div className="clay-panel clay-mint mt-4 flex items-start gap-2 p-4">
                            <FiCheckCircle className="mt-0.5 shrink-0 text-[var(--clay-positive)]" aria-hidden />
                            <p className="text-sm leading-6">Sample feedback: use the browser profiler to distinguish slow rendering from too many network requests.</p>
                        </div>
                    </aside>
                </section>
                <section id="tools" className="border-t border-[var(--fai-line)]">
                    <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-13">
                        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Practice, improve, repeat</h2>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {features.map(({ icon: Icon, title, detail }) => (
                                <article key={title} className="clay-panel p-5">
                                    <span className="clay-button grid size-10 place-items-center bg-[var(--fai-accent-soft)] text-xl text-[var(--fai-accent)]"><Icon aria-hidden /></span>
                                    <h3 className="mt-3 font-semibold">{title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-[var(--fai-muted)]">{detail}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
            {showLogin && <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />}
        </div>
    )
}

export default Home
