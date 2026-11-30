import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiCheckCircle, FiMessageSquare, FiMic } from 'react-icons/fi'
import WorkspaceNav from '../components/WorkspaceNav'
import WorkspaceGuide from '../components/WorkspaceGuide'
import InterviewPerformance from '../components/InterviewPerformance'
import { getAllInterviews } from '../apis/interview.api'
import api from '../utils/axios'
import './dashboard.css'

function Dashboard({ user, setUser }) {
    const [history, setHistory] = useState(null)
    const [loading, setLoading] = useState(true)
    const [problem, setProblem] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [logoutError, setLogoutError] = useState(false)
    const [cancelError, setCancelError] = useState('')
    const [cancelling, setCancelling] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        let active = true
        getAllInterviews().then((data) => {
            if (!active) return
            setHistory(data)
            setLoading(false)
        }).catch(() => {
            if (!active) return
            setProblem('Your interview history could not be loaded.')
            setLoading(false)
        })
        return () => { active = false }
    }, [attempt])

    async function handleLogout() {
        setLogoutError(false)
        try {
            await api.get('/api/auth/logout')
            setUser(null)
            navigate('/')
        } catch {
            setLogoutError(true)
        }
    }

    const stats = history?.stats
    const sessions = Array.isArray(history?.interviews) ? history.interviews : []
    const recent = sessions.slice(0, 5)
    const inProgress = sessions.find(interview => interview.status === 'in-progress')

    async function handleCancel() {
        if (!inProgress || cancelling || !window.confirm('Cancel this interview? You will no longer be able to resume it.')) return
        setCancelling(true)
        setCancelError('')
        try {
            await api.post(`/api/interview/${inProgress._id}/cancel`)
            setHistory(current => ({
                ...current,
                interviews: current.interviews.map(item => item._id === inProgress._id ? { ...item, status: 'cancelled' } : item),
            }))
        } catch (error) {
            setCancelError(error.response?.data?.message ?? 'Could not cancel the interview. Try again.')
        } finally {
            setCancelling(false)
        }
    }
    const metrics = [
        { label: 'Interviews', value: stats?.totalInterviews },
        { label: 'Answers submitted', value: stats?.answeredQuestions ?? sessions.reduce((sum, interview) => sum + (interview.currentQuestion ?? 0), 0) },
        { label: 'Completed', value: stats?.completed },
        { label: 'Average score', value: stats?.completed ? `${Math.round(stats.averageScore)} / 100` : null },
    ]

    return (
        <div className="workspace">
            <WorkspaceNav user={user} onLogout={handleLogout} />
            <main className="workspace-main">
                <div className="workspace-content">
                    {logoutError && <p role="alert" className="workspace-error">Could not sign out. Please try again.</p>}
                    {cancelError && <p role="alert" className="workspace-error">{cancelError}</p>}
                    <WorkspaceGuide inProgress={inProgress} onCancel={handleCancel} cancelling={cancelling} />
                    <section id="workspace-activity" className="workspace-activity" aria-labelledby="workspace-activity-title">
                        <h2 id="workspace-activity-title" className="workspace-section-title">Your interview activity</h2>
                        <dl className="workspace-metrics">
                            {metrics.map(({ label, value }) => (
                                <div key={label} className="workspace-metric">
                                    <dt>{label}</dt>
                                    <dd>{history ? (value ?? '—') : '—'}</dd>
                                </div>
                            ))}
                        </dl>

                        <div className="workspace-columns">
                            {stats && <section aria-labelledby="interview-performance" className="workspace-performance">
                                <h3 id="interview-performance">Interview performance</h3>
                                <InterviewPerformance technicalData={history.technicalData ?? []} hrData={history.hrData ?? []}
                                    technicalCount={history.technicalCount ?? 0} hrCount={history.hrCount ?? 0} />
                            </section>}

                            <section aria-labelledby="recent-interviews">
                                <h3 id="recent-interviews">Recent interviews</h3>
                                <div className="workspace-panel">
                                    {loading && <p role="status" className="workspace-note">Loading interview history…</p>}
                                    {problem && <div role="alert" className="workspace-error workspace-retry">
                                        {problem}
                                        <button type="button" onClick={() => { setProblem(''); setLoading(true); setAttempt(value => value + 1) }}>Try again</button>
                                    </div>}
                                    {!loading && !problem && !recent.length && <div className="workspace-empty">
                                        <span className="workspace-tile"><FiMessageSquare aria-hidden /></span>
                                        <div>
                                            <strong>No interviews yet</strong>
                                            <p>Start a session to see your practice history and reports here.</p>
                                        </div>
                                    </div>}
                                    {!!recent.length && <ul className="workspace-history">
                                        {recent.map((interview) => {
                                            const completed = interview.status === 'completed'
                                        if (interview.status === 'cancelled') {
                                            return <li key={interview._id} className="workspace-row">
                                                <span className="workspace-row-copy">
                                                    <strong>{interview.role}</strong>
                                                    <span>Cancelled</span>
                                                </span>
                                            </li>
                                        }
                                            return <li key={interview._id}>
                                                <Link to={`/interview/${interview._id}${completed ? '/report' : ''}`} className="workspace-row">
                                                    <span className="workspace-tile" aria-hidden>
                                                        {completed ? <FiCheckCircle /> : <FiMic />}
                                                    </span>
                                                    <span className="workspace-row-copy">
                                                        <strong>{interview.role}</strong>
                                                        <span>{interview.type === 'hr' ? 'Behavioral' : 'Technical'} · {completed ? 'Completed' : 'In progress'}</span>
                                                    </span>
                                                    <span className="workspace-row-action">{completed ? 'View report' : 'Resume'} <FiArrowRight aria-hidden /></span>
                                                </Link>
                                            </li>
                                        })}
                                    </ul>}
                                </div>
                            </section>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Dashboard
