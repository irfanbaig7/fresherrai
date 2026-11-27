import { Link } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'

export default function ToolHeader({ title, children }) {
    return (
        <header className="fai-tool-header">
            <div className="fai-tool-header-inner">
                <div className="fai-tool-header-title">
                    <Link to="/dashboard" aria-label="Back to dashboard" title="Back to dashboard"><FiArrowLeft aria-hidden /></Link>
                    <span>{title}</span>
                </div>
                {children && <div className="fai-tool-actions">{children}</div>}
            </div>
        </header>
    )
}
