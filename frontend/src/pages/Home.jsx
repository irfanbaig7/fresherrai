import { useState } from 'react'
import { FiArrowDown, FiArrowRight, FiCheckCircle, FiFileText, FiMap, FiMessageSquare } from 'react-icons/fi'
import { GiArtificialHive } from 'react-icons/gi'
import LoginModel from '../components/LoginModel'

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
            <header className="border-b border-[var(--fai-line)] bg-[var(--fai-canvas)]">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-8">
                    <a href="/" className="inline-flex items-center gap-2 text-lg font-bold tracking-tight">
                        <span className="rounded-xl bg-[var(--fai-action)] p-2 text-[var(--fai-on-action)]"><GiArtificialHive aria-hidden /></span> FresherAI
                    </a>
                    <div className="flex shrink-0 items-center gap-2">
                        <button type="button" onClick={openLogin} disabled={Boolean(retrySession)} className="min-h-11 rounded-xl border border-[var(--fai-line)] bg-[var(--fai-surface)] px-3 py-2 text-sm font-bold hover:border-[var(--fai-accent)] disabled:opacity-50">Log in</button>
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
                            <button type="button" onClick={openLogin} disabled={Boolean(retrySession)} className="inline-flex items-center gap-2 rounded-xl bg-[var(--fai-action)] px-5 py-3 text-sm font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:opacity-50">
                                Start practicing <FiArrowRight aria-hidden />
                            </button>
                            <a href="#tools" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--fai-accent)] underline underline-offset-4">Explore tools <FiArrowDown aria-hidden /></a>
                        </div>
                    </div>
                    <aside className="min-w-0 rounded-3xl bg-[radial-gradient(ellipse_at_top_right,#22745f,#102923_76%)] p-5 text-white shadow-lg sm:p-7" aria-labelledby="preview-heading">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 id="preview-heading" className="text-base font-semibold">Interview preview</h2>
                            <span className="rounded-full bg-[#e9e2ff]/15 px-3 py-1 text-xs text-[#eee8ff]">Technical · Example</span>
                        </div>
                        <div className="mt-5 rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
                            <p className="text-sm text-[#dfd9f8]">Backend Developer</p>
                            <p className="mt-2 text-lg font-semibold leading-snug">How would you diagnose a slow API endpoint?</p>
                            <div className="mt-4 h-1.5 rounded-full bg-white/15" aria-hidden><div className="h-full w-1/3 rounded-full bg-[#9ad5b0]" /></div>
                        </div>
                        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#e9e2ff] p-4 text-[#32245b]">
                            <FiCheckCircle className="mt-0.5 shrink-0" aria-hidden />
                            <p className="text-sm leading-6">Sample feedback: explain how you would measure database time separately from application time.</p>
                        </div>
                    </aside>
                </section>
                <section id="tools" className="border-t border-[var(--fai-line)] bg-[var(--fai-surface)]">
                    <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-13">
                        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Practice, improve, repeat</h2>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {features.map(({ icon: Icon, title, detail }) => (
                                <article key={title} className="rounded-2xl border border-[var(--fai-line)] p-5">
                                    <Icon className="text-xl text-[var(--fai-accent)]" aria-hidden />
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
