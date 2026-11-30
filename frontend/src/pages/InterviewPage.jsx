import { lazy, useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getInterview } from '../apis/interview.api'

const Step2interview = lazy(() => import('../components/interview/Step2interview'))
const Step3report = lazy(() => import('../components/interview/Step3report'))

function InterviewPage({ user, setUser, report = false }) {
    const { id } = useParams()
    const [resource, setResource] = useState(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let active = true
        getInterview(id).then(({ interview, serverTime }) => {
            if (!interview) throw new Error('Interview unavailable')
            if (active) setResource({ id, attempt, interview, serverTime })
        }).catch((error) => {
            const message = error.response?.status === 404 || error.response?.status === 400
                ? 'This interview could not be found.'
                : 'This interview could not be loaded. Try again.'
            if (active) setResource({ id, attempt, error: message })
        })
        return () => { active = false }
    }, [id, attempt])

    const current = resource?.id === id && resource.attempt === attempt ? resource : null
    if (!current) {
        return <main className="grid min-h-dvh place-items-center bg-[var(--fai-canvas)] text-[var(--fai-ink)]">
            <p role="status">Loading {report ? 'your report' : 'your interview'}…</p>
        </main>
    }
    const interview = current.interview
    if (interview?.status === 'cancelled') return <Navigate to="/dashboard" replace />
    const question = interview?.questions?.[interview.currentQuestion]
    if (current.error || (!report && interview.status !== 'completed' && !question)) {
        return (
            <main className="grid min-h-dvh place-items-center bg-[var(--fai-canvas)] p-4 text-[var(--fai-ink)]">
                <div className="w-full max-w-md rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-6">
                    <h1 role="alert" className="text-lg font-semibold">{current.error ?? 'This interview has no current question.'}</h1>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm">
                        <Link to="/dashboard" className="underline">Back to dashboard</Link>
                        {current.error && <button type="button" onClick={() => setAttempt(value => value + 1)} className="font-semibold text-[var(--fai-accent)]">Try again</button>}
                    </div>
                </div>
            </main>
        )
    }
    if (interview.status === 'completed') {
        return report
            ? <Step3report report={interview} setUser={setUser} />
            : <Navigate to={`/interview/${id}/report`} replace />
    }
    if (report) return <Navigate to={`/interview/${id}`} replace />

    return <Step2interview key={id + ':' + interview.currentQuestion} user={user}
        onNext={() => setAttempt(value => value + 1)} interviewData={{
        interviewId: interview._id,
        currentQuestion: interview.currentQuestion,
        totalQuestions: interview.questions.length,
        question,
        serverTime: current.serverTime,
    }} />
}

export default InterviewPage
