import { Link } from 'react-router-dom'
import { FiArrowDown, FiArrowRight, FiMic } from 'react-icons/fi'
import { preparationTools } from '../utils/preparationTools'

const tools = [
    {
        title: 'Mock Interview', to: '/interview', icon: FiMic, tone: 'mint',
        detail: 'Practice role-specific questions and get feedback.',
    },
    ...preparationTools,
]

export default function WorkspaceGuide({ inProgress }) {
    return (
        <>
            <section className="workspace-hero" aria-labelledby="workspace-welcome">
                <div>
                    <h1 id="workspace-welcome">Get ready for your next role.</h1>
                    <p>Practice interviews, polish your resume, and plan your next move.</p>
                </div>
                <div className="workspace-hero-actions">
                    {inProgress && <Link to={`/interview/${inProgress._id}`} className="workspace-hero-resume">
                        Resume interview <FiArrowRight aria-hidden />
                    </Link>}
                    <a href="#workspace-activity" className="workspace-activity-link">My activity <FiArrowDown aria-hidden /></a>
                </div>
            </section>

            <section id="workspace-guide" className="workspace-guide" aria-labelledby="workspace-guide-title">
                <h2 id="workspace-guide-title" className="workspace-section-title">Tools</h2>
                <ul className="workspace-guide-cards">
                    {tools.map(({ title, to, icon: Icon, tone, detail }) => (
                        <li key={to}>
                            <Link to={to} className="workspace-feature">
                                <span className={`workspace-tile tone-${tone}`} aria-hidden><Icon /></span>
                                <span className="workspace-feature-copy"><strong>{title}</strong><span>{detail}</span></span>
                                <FiArrowRight className="workspace-feature-arrow" aria-hidden />
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </>
    )
}
