import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiArrowRight, FiClock, FiFileText, FiMap, FiSend, FiX } from 'react-icons/fi'
import ToolHeader from '../components/ToolHeader'
import SavedResumeStatus from '../components/SavedResumeStatus'
import RoadmapResult from '../components/roadmap/RoadmapResult'
import api from '../utils/axios'

const packages = ['10 LPA', '15 LPA', '20 LPA', '30 LPA', '40 LPA']
const suggestedRoles = ['Frontend Developer', 'Backend Engineer', 'ML Engineer']

export default function Roadmap({ user, setUser }) {
    const { resume, status } = useSelector((state) => state.resume)
    const [role, setRole] = useState('')
    const [targetPackage, setTargetPackage] = useState(packages[2])
    const [useResume, setUseResume] = useState(false)
    const [roadmap, setRoadmap] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [historyOpen, setHistoryOpen] = useState(false)
    const [history, setHistory] = useState([])
    const [historyLoading, setHistoryLoading] = useState(false)
    const [historyError, setHistoryError] = useState('')
    const [openingId, setOpeningId] = useState(null)
    const historyDialog = useRef(null)
    const roleInput = useRef(null)
    const result = useRef(null)
    const lowBalance = Number.isFinite(user?.interviewCoin) && user.interviewCoin < 20

    useEffect(() => {
        if (roadmap) result.current?.focus({ preventScroll: true })
        if (roadmap) result.current?.scrollIntoView({ block: 'start' })
    }, [roadmap])

    async function loadHistory() {
        setHistoryLoading(true)
        setHistoryError('')
        try {
            const { data } = await api.get('/api/roadmap/all')
            setHistory(Array.isArray(data.data) ? data.data : [])
        } catch {
            setHistoryError('Saved roadmaps could not be loaded.')
        } finally {
            setHistoryLoading(false)
        }
    }

    function showHistory() {
        historyDialog.current.showModal()
        setHistoryOpen(true)
        void loadHistory()
    }

    async function viewRoadmap(id) {
        setOpeningId(id)
        setHistoryError('')
        try {
            const { data } = await api.get(`/api/roadmap/${id}`)
            historyDialog.current.close()
            setRoadmap(data.data)
        } catch {
            setHistoryError('That roadmap could not be opened. Try again.')
        } finally {
            setOpeningId(null)
        }
    }

    async function generate(event) {
        event.preventDefault()
        if (loading || !role.trim() || lowBalance) return
        setLoading(true)
        setError('')
        try {
            const useSavedResume = useResume && Boolean(resume)
            const { data } = await api.post('/api/roadmap/generate', {
                role: role.trim(), targetPackage, useResume: useSavedResume,
                resume: useSavedResume ? resume : undefined,
            })
            setRoadmap(data.data)
            setUser((previous) => ({ ...previous, interviewCoin: data.interviewCoin }))
        } catch (error) {
            setError(error.response?.data?.message ?? 'The roadmap could not be generated. Try again.')
        } finally {
            setLoading(false)
        }
    }

    function editInputs() {
        roleInput.current.focus({ preventScroll: true })
        roleInput.current.scrollIntoView({ block: 'center' })
    }

    return (
        <div className="fai-tool min-h-dvh">
            <ToolHeader title="Roadmap Builder">
                <button type="button" onClick={showHistory} aria-haspopup="dialog" aria-expanded={historyOpen}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--fai-line)] px-3 text-sm font-bold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]">
                    <FiClock aria-hidden /> History
                </button>
            </ToolHeader>

            <main className="mx-auto max-w-6xl px-4 py-5 sm:px-7 sm:py-9">
                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-6">
                    <section className="rounded-3xl bg-[radial-gradient(ellipse_at_top_right,#22745f,#102923_80%)] p-6 text-white sm:p-8 lg:p-9">
                        <span className="grid size-12 place-items-center rounded-2xl border border-white/20 bg-white/10 text-xl"><FiMap aria-hidden /></span>
                        <h1 className="mt-5 max-w-[17ch] text-[clamp(1.85rem,4.4vw,3.35rem)] font-extrabold leading-tight tracking-tight">Build a learning roadmap</h1>
                        <p className="mt-3 max-w-[38ch] text-sm leading-7 text-[#e1dcfc] sm:text-base">Choose a target role and salary to get a step-by-step plan, with topics, time estimates, and learning resources.</p>
                    </section>

                    <form onSubmit={generate} aria-labelledby="roadmap-setup" className="min-w-0 rounded-3xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-5 shadow-sm sm:p-7">
                        <h2 id="roadmap-setup" className="text-xl font-extrabold sm:text-2xl">Plan details</h2>
                        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,.56fr)]">
                            <div className="min-w-0">
                                <label htmlFor="roadmap-role" className="block text-sm font-extrabold">Target role</label>
                                <input id="roadmap-role" ref={roleInput} value={role} maxLength={120} required disabled={loading}
                                    onChange={(event) => setRole(event.target.value)} placeholder="e.g. Backend Developer"
                                    className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--fai-field-border)] bg-[var(--fai-field)] px-3 text-base placeholder:text-[var(--fai-muted)]" />
                            </div>
                            <div>
                                <label htmlFor="roadmap-package" className="block text-sm font-extrabold">Target salary</label>
                                <select id="roadmap-package" value={targetPackage} disabled={loading}
                                    onChange={(event) => setTargetPackage(event.target.value)}
                                    className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--fai-field-border)] bg-[var(--fai-field)] px-3 text-base">
                                    {packages.map((value) => <option key={value}>{value}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2" aria-label="Suggested roles">
                            {suggestedRoles.map((suggestion) => (
                                <button key={suggestion} type="button" onClick={() => setRole(suggestion)} aria-pressed={role === suggestion} disabled={loading}
                                    className={`min-h-11 rounded-full border px-3 text-xs font-extrabold ${role === suggestion ? 'border-[#b6abf0] bg-[var(--fai-accent-soft)] text-[var(--fai-accent)]' : 'border-[var(--fai-line)] text-[var(--fai-muted)] hover:bg-[var(--fai-field)]'}`}>
                                    {suggestion}
                                </button>
                            ))}
                        </div>

                        <div className="mt-5 rounded-xl border border-[var(--fai-line)] bg-[var(--fai-field)] p-3">
                            <label className="flex min-h-11 items-center gap-3">
                                <FiFileText className="shrink-0 text-[var(--fai-accent)]" aria-hidden />
                                <span className="flex-1 text-sm font-extrabold">Personalize with my resume</span>
                                <input type="checkbox" checked={Boolean(resume) && useResume} disabled={loading || !resume}
                                    onChange={(event) => setUseResume(event.target.checked)} className="size-5 shrink-0 accent-[var(--fai-accent)]" />
                            </label>
                            <p className="text-xs text-[var(--fai-muted)]">
                                {resume ? 'Use your existing skills and experience to tailor the plan.' : status === 'ready'
                                    ? <>No analyzed resume yet. <Link to="/scorer" className="font-bold text-[var(--fai-accent)] underline">Analyze a resume</Link></>
                                    : <SavedResumeStatus />}
                            </p>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fai-line)] pt-4">
                            <p className="text-sm text-[var(--fai-muted)]">20 coins on success{Number.isFinite(user?.interviewCoin) && <span className="block text-xs">{user.interviewCoin} available</span>}</p>
                            <button type="submit" disabled={loading || !role.trim() || lowBalance}
                                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--fai-action)] px-4 py-2 text-sm font-extrabold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto">
                                <FiSend aria-hidden /> {loading ? 'Building roadmap…' : 'Generate roadmap'}
                            </button>
                        </div>
                        {lowBalance && <p className="mt-3 text-sm text-[var(--fai-muted)]">
                            You need 20 coins to generate a roadmap. <Link to="/billing" className="font-bold text-[var(--fai-accent)] underline">View coin options</Link>
                        </p>}
                        {loading && <p role="status" className="mt-3 text-sm text-[var(--fai-muted)]">Preparing topics and gathering resources.</p>}
                        {error && <p role="alert" className="mt-3 rounded-xl bg-[var(--fai-danger-bg)] p-3 text-sm text-[var(--fai-danger)]">{error}</p>}
                    </form>
                </div>

                {roadmap && <div ref={result} tabIndex={-1} className="mt-6 scroll-mt-20 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-[var(--fai-accent)] sm:mt-8">
                    <RoadmapResult roadmap={roadmap} onEdit={editInputs} />
                </div>}
            </main>

            <dialog ref={historyDialog} className="fai-roadmap-history" aria-labelledby="roadmap-history-heading"
                onClose={() => setHistoryOpen(false)}
                onClick={(event) => { if (event.target === event.currentTarget) historyDialog.current.close() }}>
                <div className="min-h-full">
                    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--fai-line)] bg-[var(--fai-surface)] p-4 sm:p-5">
                        <h2 id="roadmap-history-heading" className="text-lg font-extrabold">Saved roadmaps</h2>
                        <button type="button" aria-label="Close history" onClick={() => historyDialog.current.close()}
                            className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--fai-accent-soft)] text-[var(--fai-accent)]">
                            <FiX aria-hidden />
                        </button>
                    </div>
                    <div className="space-y-3 p-4 sm:p-5">
                        {historyLoading && <p role="status" className="text-sm text-[var(--fai-muted)]">Loading saved roadmaps…</p>}
                        {historyError && <div role="alert" className="rounded-xl bg-[var(--fai-danger-bg)] p-3 text-sm text-[var(--fai-danger)]">
                            {historyError} <button type="button" onClick={loadHistory} className="min-h-11 font-bold underline">Refresh history</button>
                        </div>}
                        {!historyLoading && !historyError && history.length === 0 && <p className="rounded-xl bg-[var(--fai-field)] p-4 text-sm text-[var(--fai-muted)]">Your generated roadmaps will appear here.</p>}
                        {history.map((item) => (
                            <button key={item._id} type="button" disabled={openingId !== null} onClick={() => viewRoadmap(item._id)}
                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--fai-line)] p-3 text-left hover:bg-[var(--fai-accent-soft)]">
                                <span className="min-w-0">
                                    <span className="block break-words text-sm font-extrabold">{item.title}</span>
                                    <span className="block text-xs text-[var(--fai-muted)]">{openingId === item._id ? 'Opening…' : [item.targetPackage, item.duration].filter(Boolean).join(' · ')}</span>
                                </span>
                                <FiArrowRight className="shrink-0 text-[var(--fai-accent)]" aria-hidden />
                            </button>
                        ))}
                    </div>
                </div>
            </dialog>
        </div>
    )
}
