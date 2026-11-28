import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiActivity, FiArrowRight, FiCheckCircle, FiClock, FiMessageSquare, FiMic } from 'react-icons/fi'
import WorkspaceNav from '../components/WorkspaceNav'
import WorkspaceGuide from '../components/WorkspaceGuide'
import InterviewGraph from '../components/InterviewGraph'
import { getAllInterviews } from '../apis/interview.api'
import api from '../utils/axios'
import './dashboard.css'

function Dashboard({ user, setUser }) {
    const [history, setHistory] = useState(null)
    const [loading, setLoading] = useState(true)
    const [problem, setProblem] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [logoutError, setLogoutError] = useState(false)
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
    const metrics = [
        { label: 'Interviews', value: stats?.totalInterviews, icon: FiMic, tone: 'violet' },
        { label: 'Answers submitted', value: stats?.answeredQuestions ?? sessions.reduce((sum, interview) => sum + (interview.currentQuestion ?? 0), 0), icon: FiMessageSquare, tone: 'blue' },
        { label: 'Completed', value: stats?.completed, icon: FiCheckCircle, tone: 'mint' },
        { label: 'Average score', value: stats?.completed ? `${Math.round(stats.averageScore)} / 100` : null, icon: FiActivity, tone: 'peach' },
    ]

    return (
        <div className="workspace">
            <WorkspaceNav user={user} onLogout={handleLogout} />
            <main className="workspace-main">
                <div className="workspace-content">
                    {logoutError && <p role="alert" className="workspace-error">Could not sign out. Please try again.</p>}
                    <WorkspaceGuide inProgress={inProgress} />
                    <section id="workspace-activity" className="workspace-activity" aria-labelledby="workspace-activity-title">
                        <h2 id="workspace-activity-title" className="workspace-section-title">Your interview activity</h2>
                        <dl className="workspace-metrics">
                            {metrics.map(({ label, value, icon: Icon, tone }) => (
                                <div key={label} className="workspace-metric">
                                    <span className={`workspace-tile tone-${tone}`} aria-hidden><Icon /></span>
                                    <dt>{label}</dt>
                                    <dd>{history ? (value ?? '—') : '—'}</dd>
                                </div>
                            ))}
                        </dl>

                        <div className="workspace-columns">
                            {stats?.completed > 0 && <section aria-labelledby="interview-performance" className="workspace-performance">
                                <h3 id="interview-performance">Interview performance</h3>
                                <InterviewGraph technicalData={history.technicalData ?? []} hrData={history.hrData ?? []}
                                    technicalCount={history.technicalCount ?? 0} hrCount={history.hrCount ?? 0} />
                            </section>}

                            <section className="workspace-panel" aria-labelledby="recent-interviews">
                                <div className="workspace-panel-heading">
                                    <h3 id="recent-interviews">Recent interviews</h3>
                                    <FiClock aria-hidden />
                                </div>
                                {loading && <p role="status" className="workspace-note">Loading interview history…</p>}
                                {problem && <div role="alert" className="workspace-error workspace-retry">
                                    {problem}
                                    <button type="button" onClick={() => { setProblem(''); setLoading(true); setAttempt(value => value + 1) }}>Try again</button>
                                </div>}
                                {!loading && !problem && !recent.length && <div className="workspace-empty">
                                    <span className="workspace-tile tone-violet"><FiMessageSquare aria-hidden /></span>
                                    <div>
                                        <strong>No interviews yet</strong>
                                        <p>Start a session to see your practice history and reports here.</p>
                                    </div>
                                </div>}
                                {!!recent.length && <ul className="workspace-history">
                                    {recent.map((interview) => {
                                        const completed = interview.status === 'completed'
                                        return <li key={interview._id}>
                                            <Link to={`/interview/${interview._id}${completed ? '/report' : ''}`} className="workspace-row">
                                                <span className={`workspace-tile tone-${completed ? 'mint' : 'violet'}`} aria-hidden>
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
                            </section>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Dashboard
