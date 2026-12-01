import { lazy, Suspense, useState } from 'react'
import { FiArrowDown, FiArrowRight, FiFileText, FiMap, FiMessageSquare, FiTarget } from 'react-icons/fi'
import BrandMark from '../components/BrandMark'
import { brandName } from '../utils/brand'

const LoginModel = lazy(() => import('../components/LoginModel'))

const features = [
    { icon: FiMessageSquare, title: 'Mock interviews', detail: 'Practice technical or behavioral questions, get feedback on each answer, and review a scored report.' },
    { icon: FiFileText, title: 'Resume tools', detail: 'Build a resume, or upload your PDF to get an ATS score and specific improvements.' },
    { icon: FiMap, title: 'Learning roadmaps', detail: 'Choose a role and get a step-by-step learning plan with resources for each topic.' },
    { icon: FiTarget, title: 'AI career coaching', detail: 'Compare your experience to a job posting or get feedback on a behavioral answer using the STAR format.' },
]

function Home({ setUser, retrySession, sessionPending = false }) {
    const [showLogin, setShowLogin] = useState(false)
    const openLogin = () => setShowLogin(true)
    const signInUnavailable = sessionPending || Boolean(retrySession)

    return (
        <div className="min-h-dvh bg-[var(--fai-canvas)] text-[var(--fai-ink)]">
            <header className="border-b border-[var(--fai-line)] bg-[var(--fai-surface)]">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-8">
                    <a href="/" className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight">
                        <BrandMark className="control-shape size-9 shrink-0" /> {brandName}
                    </a>
                    <div className="flex shrink-0 items-center gap-2">
                        <button type="button" onClick={openLogin} disabled={signInUnavailable} className="min-h-11 px-2 text-sm font-semibold hover:text-[var(--fai-accent)] hover:underline disabled:opacity-50">Log in</button>
                    </div>
                </div>
            </header>
            <main>
                {signInUnavailable && <div role="status" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-5 pt-4 text-sm text-[var(--fai-muted)] sm:px-8">
                    <span>{sessionPending ? 'The server is starting. Sign-in will be available shortly.' : 'Sign-in is temporarily unavailable.'}</span>
                    {retrySession && <button type="button" onClick={retrySession} className="min-h-11 font-semibold text-[var(--fai-accent)] underline">Try again</button>}
                </div>}
                <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:py-24">
                    <div>
                        <h1 className="max-w-[15ch] text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.04em]">Prepare for your next job interview</h1>
                        <p className="mt-5 max-w-md text-base leading-7 text-[var(--fai-muted)]">Practice with role-specific questions, improve your resume, and know what to work on next.</p>
                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <button type="button" onClick={openLogin} disabled={signInUnavailable} className="control-shape inline-flex items-center gap-2 bg-[var(--fai-action)] px-5 py-3 text-sm font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:opacity-50">
                                Start practicing <FiArrowRight aria-hidden />
                            </button>
                            <a href="#tools" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--fai-accent)] underline underline-offset-4">Explore tools <FiArrowDown aria-hidden /></a>
                        </div>
                    </div>
                    <aside className="surface-panel interview-sheet min-w-0 p-6 sm:p-9" aria-labelledby="preview-heading">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 id="preview-heading" className="text-base font-semibold">Interview preview</h2>
                            <span className="text-xs text-[var(--fai-muted)]">Technical · Example</span>
                        </div>
                        <div className="mt-6 border-t border-[var(--fai-line)] pt-6">
                            <p className="text-sm text-[var(--fai-muted)]">Frontend engineer</p>
                            <p className="mt-2 max-w-[29ch] text-xl font-semibold leading-snug sm:text-2xl">A search page lags while you type. How would you find the cause?</p>
                        </div>
                        <div className="feedback-note mt-6">
                            <p className="text-xs font-semibold text-[var(--fai-accent)]">Sample feedback</p>
                            <p className="mt-1 text-sm leading-6 text-[var(--fai-muted)]">Use the browser profiler to tell slow rendering apart from too many network requests.</p>
                        </div>
                    </aside>
                </section>
                <section id="tools" className="border-t border-[var(--fai-line)]">
                    <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
                        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Tools for interview prep</h2>
                        <div className="landing-tools mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {features.map(({ icon: Icon, title, detail }) => (
                                <article key={title} className="surface-panel p-5">
                                    <span className="inline-flex text-[var(--fai-muted)]"><Icon size={18} strokeWidth={1.5} aria-hidden /></span>
                                    <h3 className="mt-3 font-semibold">{title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-[var(--fai-muted)]">{detail}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
            {showLogin && <Suspense fallback={<p role="status" className="fixed bottom-4 right-4 surface-panel p-3">Opening sign-in…</p>}>
                <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />
            </Suspense>}
        </div>
    )
}

export default Home
