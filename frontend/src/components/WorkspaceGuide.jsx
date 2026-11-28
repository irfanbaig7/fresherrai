import { Link } from 'react-router-dom'
import { FiArrowDown, FiArrowRight, FiCreditCard, FiFileText, FiMic, FiSettings, FiTarget } from 'react-icons/fi'
import { preparationTools } from '../utils/preparationTools'

const groups = [
    { id: 'practice', title: 'Practice interviews', prompt: 'Get ready to answer interview questions', icon: FiMic, tone: 'mint' },
    { id: 'resume', title: 'Improve your resume', prompt: 'Create or review my resume', icon: FiFileText, tone: 'violet' },
    { id: 'planning', title: 'Plan your next move', prompt: 'Evaluate a job or decide what to learn', icon: FiTarget, tone: 'blue' },
]

const tools = [
    {
        title: 'Mock Interview', to: '/interview', icon: FiMic, tone: 'mint', group: 'practice',
        detail: 'Rehearse a technical or behavioral interview tailored to the role you want.',
        input: 'Target role, interview type and an optional analyzed resume',
        output: 'Six practice questions, feedback on each answer and a scored report',
        action: 'Start an interview',
    },
    ...preparationTools,
]

export default function WorkspaceGuide({ inProgress }) {
    return (
        <>
            <section className="workspace-hero" aria-labelledby="workspace-welcome">
                <div className="workspace-hero-copy">
                    <h1 id="workspace-welcome">Get ready for your next role.</h1>
                    <p>Explore six tools for preparing your resume, practicing interviews, and deciding what to learn or apply for next.</p>
                    <div className="workspace-hero-actions">
                        <a href="#workspace-guide" className="workspace-primary">Explore the tools <FiArrowDown aria-hidden /></a>
                        <a href="#workspace-activity" className="workspace-activity-link">View my activity</a>
                    </div>
                    {inProgress && <Link to={`/interview/${inProgress._id}`} className="workspace-hero-resume">
                        <FiMic aria-hidden /> Resume practice: {inProgress.role} <FiArrowRight aria-hidden />
                    </Link>}
                </div>
                <nav className="workspace-goals" aria-labelledby="workspace-goals-title">
                    <h2 id="workspace-goals-title">What do you want to do?</h2>
                    {groups.map(({ id, prompt, icon: Icon, tone }) => (
                        <a key={id} href={`#guide-${id}`}>
                            <span className={`workspace-tile tone-${tone}`} aria-hidden><Icon /></span>
                            <span>{prompt}</span>
                            <FiArrowRight aria-hidden />
                        </a>
                    ))}
                </nav>
            </section>

            <section id="workspace-guide" className="workspace-guide" aria-labelledby="workspace-guide-title">
                <h2 id="workspace-guide-title" className="workspace-section-title">What each tool does</h2>
                <div className="workspace-guide-groups">
                    {groups.map(({ id, title }) => (
                        <section key={id} id={`guide-${id}`} className="workspace-guide-group" aria-labelledby={`guide-title-${id}`}>
                            <h3 id={`guide-title-${id}`}>{title}</h3>
                            <div className="workspace-guide-cards">
                                {tools.filter(tool => tool.group === id).map(({ title, to, icon: Icon, tone, detail, input, output, action }) => (
                                    <article key={to} className="workspace-feature">
                                        <header className="workspace-feature-heading">
                                            <span className={`workspace-tile tone-${tone}`} aria-hidden><Icon /></span>
                                            <h4>{title}</h4>
                                        </header>
                                        <p>{detail}</p>
                                        <dl>
                                            <div><dt>Bring</dt><dd>{input}</dd></div>
                                            <div><dt>Get</dt><dd>{output}</dd></div>
                                        </dl>
                                        <Link to={to} className="workspace-feature-action">{action} <FiArrowRight aria-hidden /></Link>
                                    </article>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
                <div className="workspace-guide-utilities">
                    <Link to="/billing"><FiCreditCard aria-hidden /><span><strong>Coins &amp; billing</strong>Check your balance, tool costs, and coin packs.</span><FiArrowRight aria-hidden /></Link>
                    <Link to="/settings"><FiSettings aria-hidden /><span><strong>Settings</strong>Switch between light and dark mode.</span><FiArrowRight aria-hidden /></Link>
                </div>
            </section>
        </>
    )
}
