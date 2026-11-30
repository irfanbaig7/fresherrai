import { useState } from 'react'
import { FiCopy } from 'react-icons/fi'

const categories = { technical: 'Required technical skills', experience: 'Professional experience', preferred: 'Preferred skills', education: 'Education' }
const statuses = { matched: 'Matched', partial: 'Partially matched', missing: 'Missing', unverified: 'Not verified' }
const decisions = { apply: 'Apply', 'apply-with-gaps': 'Consider applying with gaps', 'build-first': 'Build the required experience first' }

function Notes({ title, entries }) {
    return <section className="field-surface p-4">
        <h3 className="font-semibold">{title}</h3>
        {entries.length ? <ul className="mt-2 list-disc space-y-2 pl-5">{entries.map((item, index) => <li key={index}>{item}</li>)}</ul>
            : <p className="text-sm text-[var(--fai-muted)]">None identified.</p>}
    </section>
}

function MatchDetails({ result }) {
    return <>
        <dl className="field-surface space-y-2 p-4">
            {result.breakdown.map(({ category, score, weight }) => <div key={category} className="flex flex-wrap justify-between gap-x-2">
                <dt>{categories[category]}</dt><dd>{Math.round(score)} / 100 ({Number(weight.toFixed(1))}% weight)</dd>
            </div>)}
        </dl>
        {Object.entries(statuses).map(([status, label]) => {
            const requirements = result.requirements.filter(item => item.status === status)
            return <section key={status} className="border border-[var(--fai-line)] p-4">
                <h3 className="font-semibold">{label}</h3>
                {requirements.length ? <ul className="mt-2 space-y-3">{requirements.map(item => <li key={item.requirement} className="break-words">
                    <strong>{item.requirement}</strong>{status !== 'matched' && <span className="ml-2 text-xs text-[var(--fai-muted)]">{item.category === 'preferred' ? 'Optional' : 'Mandatory'}</span>}
                    <p>{item.reason}</p>
                    {item.evidence && <blockquote className="mt-1 text-sm text-[var(--fai-muted)]">Evidence: {item.evidence}</blockquote>}
                </li>)}</ul> : <p className="text-sm text-[var(--fai-muted)]">None identified.</p>}
            </section>
        })}
        <section className="field-surface p-4">
            <h3 className="font-semibold">Prioritized improvement plan</h3>
            {result.plan.length ? <ol className="mt-2 list-decimal space-y-2 pl-5">{result.plan.map(({ requirement, action }, index) => <li key={index}><strong>{requirement}</strong><p>{action}</p></li>)}</ol>
                : <p>No gap-specific improvements identified.</p>}
        </section>
        <section className="feedback-note py-2"><h3 className="font-semibold">{decisions[result.recommendation.decision]}</h3><p>{result.recommendation.reason}</p></section>
    </>
}

function StarDetails({ result }) {
    const [copyStatus, setCopyStatus] = useState('')
    async function copyAnswer() {
        try {
            await navigator.clipboard.writeText(result.rewrite)
            setCopyStatus('Revised answer copied.')
        } catch {
            setCopyStatus('Could not copy. Select the revised answer to copy it manually.')
        }
    }
    return <>
        <dl className="grid gap-3 sm:grid-cols-2">{Object.entries(result.components).map(([name, part]) => <div key={name} className="field-surface p-4">
            <dt className="font-semibold capitalize">{name} <span className="normal-case">{part.score} / 25</span></dt>
            <dd>{part.reason}</dd>
        </div>)}</dl>
        <Notes title="What worked" entries={result.strengths} />
        <Notes title="What to improve" entries={result.weaknesses} />
        <section className="feedback-note py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">Revised answer</h3>
                <button type="button" onClick={copyAnswer} className="inline-flex min-h-11 items-center gap-2 border border-[var(--fai-line)] px-3 text-sm">
                    <FiCopy aria-hidden /> Copy revised answer
                </button>
            </div>
            {copyStatus && <p role="status" className="text-sm">{copyStatus}</p>}
            <p className="mt-2 whitespace-pre-wrap break-words leading-7">{result.rewrite}</p>
        </section>
        <Notes title="Follow-up questions" entries={result.followUps} />
    </>
}

export default function CoachFeedback({ tool, result, jobMatch, resultRef }) {
    return <section ref={resultRef} tabIndex={-1} aria-labelledby="coach-feedback" className="scroll-mt-24 space-y-4 surface-panel p-5 sm:p-7">
        <div>
            <h2 id="coach-feedback" className="text-xl font-semibold">{tool.scoreLabel}</h2>
            <p className="mt-2 text-4xl font-semibold tabular-nums text-[var(--fai-accent)]">{result.score}<span className="text-base"> / 100</span></p>
            <p className="mt-2 text-sm text-[var(--fai-muted)]">{jobMatch ? 'An estimate based on the evidence provided. It does not predict hiring decisions.' : tool.scoreNote}</p>
        </div>
        <p className="break-words leading-7">{result.summary}</p>
        {jobMatch ? <MatchDetails result={result} /> : <StarDetails result={result} />}
    </section>
}
