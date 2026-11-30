import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiCopy, FiMessageSquare, FiTarget } from 'react-icons/fi'
import { useSelector } from 'react-redux'
import ToolHeader from '../components/ToolHeader'
import SavedResumeStatus from '../components/SavedResumeStatus'
import api from '../utils/axios'

const COST = 10
const tools = {
    'job-match': {
        title: 'AI Job Match',
        headline: 'Compare your experience with a job posting',
        description: 'Get a match score, see which skills you can highlight, and spot gaps before applying.',
        action: 'Analyze job match',
        scoreLabel: 'Job match score',
        scoreNote: 'Based on the job description and experience you provided.',
        icon: FiTarget,
        fields: [
            { name: 'jobDescription', label: 'Job description', hint: 'Paste the responsibilities and requirements for the role.', min: 40, max: 8000, rows: 7 },
            { name: 'profile', label: 'Your experience', hint: 'Paste relevant skills, projects, or work experience.', min: 30, max: 8000, rows: 6 },
        ],
    },
    'star-coach': {
        title: 'AI STAR Coach',
        headline: 'Practice a behavioral answer',
        description: 'Get feedback on Situation, Task, Action, and Result, plus a revised answer and follow-up questions.',
        action: 'Coach my answer',
        scoreLabel: 'Answer score',
        scoreNote: 'Based on how clearly your draft covers each STAR step.',
        icon: FiMessageSquare,
        fields: [
            { name: 'question', label: 'Interview question', hint: 'For example, tell me about a time you handled a difficult deadline.', min: 10, max: 500, rows: 2 },
            { name: 'answer', label: 'Your draft answer', hint: 'Explain what happened, what you did, and how it turned out.', min: 30, max: 5000, rows: 8 },
        ],
    },
}

function Feedback({ tool, result, jobMatch, resultRef }) {
    const contentRef = useRef(null)
    const [copyStatus, setCopyStatus] = useState('')
    const lists = jobMatch ? [
        { title: 'Where you match', items: result.matches, empty: 'The profile did not demonstrate a clear match.' },
        { title: 'Gaps to address', items: result.gaps, empty: 'No clear gaps were identified in the provided material.' },
        { title: 'What to do next', items: result.nextSteps },
    ] : [{ title: 'Practice these follow-ups', items: result.followUps }]

    async function copyFeedback() {
        try {
            await navigator.clipboard.writeText(tool.scoreLabel + ' ' + result.score + '/100\n\n' + contentRef.current.innerText)
            setCopyStatus('Feedback copied.')
        } catch {
            setCopyStatus('Could not copy. Select the text to copy it manually.')
        }
    }

    return (
        <section ref={resultRef} tabIndex={-1} aria-labelledby="coach-feedback" className="scroll-mt-20 surface-panel p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 id="coach-feedback" className="text-xl font-semibold">{tool.scoreLabel}</h2>
                    <p className="mt-2 text-4xl font-semibold tabular-nums text-[var(--fai-accent)]">{result.score}<span className="text-base text-[var(--fai-muted)]"> / 100</span></p>
                    <p className="mt-2 text-sm text-[var(--fai-muted)]">{tool.scoreNote}</p>
                </div>
                <button type="button" onClick={copyFeedback} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--fai-line)] px-3 text-sm font-semibold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]">
                    <FiCopy aria-hidden /> Copy feedback
                </button>
            </div>
            {copyStatus && <p role="status" className="mt-2 text-sm text-[var(--fai-muted)]">{copyStatus}</p>}
            <div ref={contentRef} className="mt-4 space-y-4 break-words">
                <p className="leading-7">{result.summary}</p>
                {!jobMatch && <>
                    <section className="feedback-note py-2">
                        <h3 className="font-semibold">STAR feedback</h3>
                        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                            {['Situation', 'Task', 'Action', 'Result'].map(label => <div key={label} className="min-w-0">
                                <dt className="font-semibold">{label}</dt>
                                <dd className="mt-1 text-[var(--fai-muted)]">{result[label.toLowerCase()]}</dd>
                            </div>)}
                        </dl>
                    </section>
                    <section className="feedback-note py-2">
                        <h3 className="font-semibold">Revised answer</h3>
                        <p className="mt-2 whitespace-pre-wrap leading-7">{result.rewrite}</p>
                    </section>
                </>}
                {lists.map(({ title, items, empty }) => (
                    <section key={title} className="rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-field)] p-4">
                        <h3 className="font-semibold">{title}</h3>
                        {items.length ? <ul className="mt-2 list-disc space-y-2 pl-5">
                            {items.map((item, index) => <li key={index}>{item}</li>)}
                        </ul> : <p className="mt-2 text-[var(--fai-muted)]">{empty}</p>}
                    </section>
                ))}
            </div>
        </section>
    )
}

export default function CareerCoach({ mode, user, setUser }) {
    const tool = tools[mode]
    const Icon = tool.icon
    const jobMatch = mode === 'job-match'
    const { resume, status } = useSelector(state => state.resume)
    const [values, setValues] = useState({})
    const [useSavedResume, setUseSavedResume] = useState(false)
    const [result, setResult] = useState(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const resultRef = useRef(null)
    const saved = jobMatch && Boolean(resume) && useSavedResume
    const fields = tool.fields.filter(field => !(saved && field.name === 'profile'))
    const valid = fields.every(({ name, min }) => (values[name]?.trim().length ?? 0) >= min)
    const lowBalance = Number.isFinite(user.interviewCoin) && user.interviewCoin < COST

    useEffect(() => {
        if (result) resultRef.current?.focus()
    }, [result])

    async function handleSubmit(event) {
        event.preventDefault()
        if (!valid || busy || lowBalance) return
        setBusy(true)
        setError('')
        try {
            const input = Object.fromEntries(fields.map(({ name }) => [name, values[name].trim()]))
            const { data } = await api.post('/api/resume/' + mode, jobMatch ? { ...input, useSavedResume: saved } : input)
            setResult(data.data)
            setUser(current => current && { ...current, interviewCoin: data.interviewCoin })
        } catch (cause) {
            setError(cause.response?.data?.message ?? 'Could not reach the AI coach. Check your connection and try again.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="fai-tool min-h-dvh">
            <ToolHeader title={tool.title}>
                <Link to="/billing" className="rounded-xl bg-[var(--fai-accent-soft)] px-3 py-2 text-sm font-semibold text-[var(--fai-accent)]">
                    {user.interviewCoin ?? '—'} coins
                </Link>
            </ToolHeader>
            <main className="mx-auto grid max-w-6xl items-start gap-5 px-4 py-6 sm:px-6 sm:py-9 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                <section className="p-1 sm:py-4">
                    <span className="inline-flex text-[var(--fai-muted)]"><Icon size={18} aria-hidden /></span>
                    <h1 className="mt-4 text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-tight tracking-tight">{tool.headline}</h1>
                    <p className="mt-3 max-w-[42ch] leading-7 text-[var(--fai-muted)]">{tool.description}</p>
                    {result && <p className="mt-3 max-w-[42ch] text-sm text-[var(--fai-muted)]">Copy your feedback to keep it after leaving this page.</p>}
                    <Link to={jobMatch ? '/star-coach' : '/job-match'} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--fai-accent)]">
                        {jobMatch ? 'Try AI STAR Coach' : 'Try AI Job Match'} <FiArrowRight aria-hidden />
                    </Link>
                </section>
                <div className="min-w-0 space-y-5">
                    <form onSubmit={handleSubmit} className="surface-panel p-5 sm:p-7">
                        <fieldset disabled={busy} className="min-w-0 space-y-5">
                            {jobMatch && <div className="rounded-xl bg-[var(--fai-field)] px-3 py-2">
                                {resume ? <label className="flex min-h-11 items-center gap-3 font-semibold">
                                    <input type="checkbox" checked={saved} onChange={event => setUseSavedResume(event.target.checked)} className="size-5 accent-[var(--fai-accent)]" />
                                    Use my analyzed resume
                                </label> : <p className="py-1 text-sm text-[var(--fai-muted)]">
                                    {status === 'ready' ? <>Paste your experience below or <Link to="/scorer" className="font-semibold text-[var(--fai-accent)] underline">analyze your resume first</Link>.</> : <SavedResumeStatus />}
                                </p>}
                            </div>}
                            {fields.map(({ name, label, hint, min, max, rows }) => (
                                <div key={name}>
                                    <label htmlFor={name} className="block font-semibold">{label}</label>
                                    <p id={name + '-hint'} className="mt-1 text-sm text-[var(--fai-muted)]">{hint}</p>
                                    <textarea id={name} minLength={min} maxLength={max} rows={rows} required aria-describedby={`${name}-hint ${name}-length`}
                                        value={values[name] ?? ''} onChange={event => setValues(current => ({ ...current, [name]: event.target.value }))}
                                        className="mt-2 w-full resize-y rounded-xl border border-[var(--fai-field-border)] bg-[var(--fai-field)] px-3 py-2 text-base" />
                                    <p id={name + '-length'} className="text-xs tabular-nums text-[var(--fai-muted)]">
                                        {values[name]?.trim().length ?? 0} characters · {min} minimum
                                    </p>
                                </div>
                            ))}
                        </fieldset>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fai-line)] pt-4">
                            <p className="text-sm text-[var(--fai-muted)]">{COST} coins per successful result</p>
                            <button type="submit" disabled={!valid || busy || lowBalance} className="inline-flex min-h-12 w-full items-center justify-center gap-2 control-shape bg-[var(--fai-action)] px-4 text-sm font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:opacity-55 sm:w-auto">
                                {busy ? 'Generating feedback…' : tool.action} <FiArrowRight aria-hidden />
                            </button>
                        </div>
                        {busy && <p role="status" className="mt-3 text-sm text-[var(--fai-muted)]">The AI coach is reviewing your input.</p>}
                        {lowBalance && <p className="mt-3 text-sm">You need {COST} coins. <Link to="/billing" className="font-semibold text-[var(--fai-accent)] underline">Get coins</Link></p>}
                        {error && <p role="alert" className="mt-3 rounded-xl bg-[var(--fai-danger-bg)] p-3 text-sm text-[var(--fai-danger)]">{error}</p>}
                    </form>
                    {result && <Feedback tool={tool} result={result} jobMatch={jobMatch} resultRef={resultRef} />}
                </div>
            </main>
        </div>
    )
}
