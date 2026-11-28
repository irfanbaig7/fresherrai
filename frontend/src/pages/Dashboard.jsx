import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiActivity, FiArrowRight, FiCheckCircle, FiClock, FiMessageSquare, FiMic } from 'react-icons/fi'
import WorkspaceNav from '../components/WorkspaceNav'
import InterviewGraph from '../components/InterviewGraph'
import { getAllInterviews } from '../apis/interview.api'
import api from '../utils/axios'
import { preparationTools } from '../utils/preparationTools'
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
    const firstName = user?.name?.trim().split(/\s+/)[0]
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
                    <section className="workspace-hero" aria-labelledby="workspace-welcome">
                        <div className="workspace-hero-copy">
                            <h1 id="workspace-welcome">{firstName ? `Welcome back, ${firstName}` : 'Welcome to FresherAI'}</h1>
                            <p>Build confidence for your next role with interview practice and feedback you can act on.</p>
                            <div className="workspace-hero-actions">
                                <Link to="/interview" className="workspace-primary">Start an interview <FiArrowRight aria-hidden /></Link>
                            </div>
                        </div>
                        <aside className="workspace-session">
                            <span className="workspace-session-icon"><FiMic aria-hidden /></span>
                            <div>
                                <p>{inProgress ? 'In progress' : 'Mock interview'}</p>
                                <h2>{inProgress ? inProgress.role : 'Six questions. Feedback on every answer.'}</h2>
                                {inProgress && <Link to={`/interview/${inProgress._id}`}>Resume practice <FiArrowRight aria-hidden /></Link>}
                            </div>
                        </aside>
                    </section>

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
                        <section className="workspace-panel workspace-history-panel" aria-labelledby="recent-interviews">
                            <div className="workspace-panel-heading">
                                <h2 id="recent-interviews">Recent interviews</h2>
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

                        <section className="workspace-panel workspace-tools-panel" aria-labelledby="workspace-tools">
                            <div className="workspace-panel-heading"><h2 id="workspace-tools">Preparation tools</h2></div>
                            <ul className="workspace-tools">
                                {preparationTools.map(({ title, detail, to, icon: Icon, tone }) => (
                                    <li key={to}>
                                        <Link to={to} className="workspace-row workspace-tool-link">
                                            <span className={`workspace-tile tone-${tone}`} aria-hidden><Icon /></span>
                                            <span className="workspace-row-copy"><strong>{title}</strong><span>{detail}</span></span>
                                            <FiArrowRight className="workspace-tool-arrow" aria-hidden />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {stats?.completed > 0 && <section aria-labelledby="interview-performance" className="workspace-performance">
                            <h2 id="interview-performance">Interview performance</h2>
                            <InterviewGraph technicalData={history.technicalData ?? []} hrData={history.hrData ?? []}
                                technicalCount={history.technicalCount ?? 0} hrCount={history.hrCount ?? 0} />
                        </section>}
                    </div>
                </div>
            </main>
        </div>
    )
}

export default Dashboard
