import { useEffect, useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiEye } from 'react-icons/fi'
import ToolHeader from '../components/ToolHeader'
import ResumeForm from '../components/resume/ResumeForm'
import initialData from '../components/resume/initialData'
import PreviewResume from '../components/resume/PreviewResume'

const steps = [
    { title: 'Personal Information', subtitle: 'Add the contact details you want recruiters to use.' },
    { title: 'Professional Summary', subtitle: 'Introduce yourself in a few sentences.' },
    { title: 'Skills', subtitle: 'List the skills that are relevant to your target role.' },
    { title: 'Work Experience', subtitle: 'Highlight the results of your jobs and internships.' },
    { title: 'Projects', subtitle: 'Show what you built and the tools you used.' },
    { title: 'Education', subtitle: 'Include your academic background.' },
]

function loadDraft(draftKey) {
    if (!draftKey) return initialData
    try {
        return { ...initialData, ...JSON.parse(sessionStorage.getItem(draftKey)) }
    } catch {
        return initialData
    }
}

export default function ResumeBuilder({ userId, setUser }) {
    const draftKey = userId && `fresherai.resume-draft.${userId}`
    const [step, setStep] = useState(0)
    const [data, setData] = useState(() => loadDraft(draftKey))
    const [showPreview, setShowPreview] = useState(false)
    const active = steps[step]
    const last = step === steps.length - 1
    const preview = () => setShowPreview(true)

    useEffect(() => {
        if (!draftKey) return
        try {
            sessionStorage.setItem(draftKey, JSON.stringify(data))
        } catch {
            // The editor remains usable when browser storage is unavailable.
        }
    }, [data, draftKey])

    if (showPreview) return <PreviewResume data={data} setUser={setUser} onBack={() => setShowPreview(false)} />

    return (
        <div className="fai-tool min-h-dvh">
            <ToolHeader title="Resume Builder">
                <button type="button" onClick={preview} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-[var(--fai-line)] px-3 text-sm font-bold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]">
                    <FiEye aria-hidden /> Preview
                </button>
            </ToolHeader>
            <main className="mx-auto max-w-5xl px-4 py-5 sm:px-7 sm:py-9">
                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-6">
                    <label className="grid gap-1 text-sm font-bold lg:hidden">
                        Resume section
                        <select value={step} onChange={event => setStep(Number(event.target.value))}
                            className="min-h-11 w-full rounded-xl border border-[var(--fai-line)] bg-[var(--fai-surface)] px-3 text-[var(--fai-ink)]">
                            {steps.map(({ title }, index) => <option key={title} value={index}>{title}</option>)}
                        </select>
                    </label>
                    <nav aria-label="Resume sections" className="hidden rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-3 lg:block">
                        {steps.map(({ title }, index) => (
                            <button key={title} type="button" onClick={() => setStep(index)} aria-current={step === index ? 'step' : undefined}
                                className={`block min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm font-bold ${step === index ? 'bg-[var(--fai-accent-soft)] text-[var(--fai-accent)]' : 'text-[var(--fai-muted)] hover:bg-[var(--fai-field)]'}`}>
                                {title}
                            </button>
                        ))}
                    </nav>
                    <section aria-labelledby="resume-step-heading" className="min-w-0 rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-4 shadow-sm sm:p-7">
                        <div className="mb-6">
                            <p className="text-sm font-bold text-[var(--fai-accent)]">Step {step + 1} of {steps.length}</p>
                            <div role="progressbar" aria-label="Resume sections" aria-valuemin={0} aria-valuemax={steps.length}
                                aria-valuenow={step + 1} className="mb-4 mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--fai-accent-soft)]">
                                <div className="h-full rounded-full bg-[var(--fai-accent)]" style={{ width: `${(step + 1) / steps.length * 100}%` }} />
                            </div>
                            <h1 id="resume-step-heading" className="text-[clamp(1.65rem,3.1vw,2.4rem)] font-extrabold leading-tight">{active.title}</h1>
                            <p className="mt-1 text-sm text-[var(--fai-muted)]">{active.subtitle}</p>
                        </div>
                        <ResumeForm step={step + 1} data={data} setData={setData} />
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fai-line)] pt-4">
                            <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}
                                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--fai-line)] px-3 py-2 text-sm font-bold disabled:opacity-45">
                                <FiArrowLeft aria-hidden /> Previous
                            </button>
                            <button type="button" onClick={last ? preview : () => setStep(step + 1)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--fai-action)] px-3 py-2 text-sm font-bold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)]">
                                {last ? <>Preview resume <FiEye aria-hidden /></> : <>Next <FiArrowRight aria-hidden /></>}
                            </button>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    )
}
