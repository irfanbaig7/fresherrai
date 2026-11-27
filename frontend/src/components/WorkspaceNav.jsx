import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { FiChevronDown, FiCreditCard, FiLogOut, FiMenu, FiSettings } from 'react-icons/fi'
import { GiArtificialHive } from 'react-icons/gi'
import { preparationTools } from '../utils/preparationTools'

export default function WorkspaceNav({ user, onLogout }) {
    const account = useRef(null)
    const features = useRef(null)
    const accountTrigger = useRef(null)
    const featuresTrigger = useRef(null)
    const accountId = useId()
    const featuresId = useId()
    const [openMenu, setOpenMenu] = useState(null)
    const featuresOpen = openMenu === 'features'
    const accountOpen = openMenu === 'account'
    const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U'

    useEffect(() => {
        if (!openMenu) return
        const active = openMenu === 'features' ? features : account
        function dismiss(event) {
            if (!active.current?.contains(event.target)) setOpenMenu(null)
        }
        document.addEventListener('pointerdown', dismiss)
        return () => document.removeEventListener('pointerdown', dismiss)
    }, [openMenu])

    function toggle(menu) {
        setOpenMenu(current => current === menu ? null : menu)
    }

    function dismissOnBlur(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null)
    }

    function dismissOnEscape(event, trigger, open) {
        if (open && event.key === 'Escape') {
            event.preventDefault()
            setOpenMenu(null)
            trigger.current?.focus()
        }
    }

    return (
        <header className="workspace-topbar">
            <div className="workspace-topbar-inner">
                <Link to="/dashboard" className="workspace-brand" aria-label="FresherAI dashboard">
                    <span className="workspace-logo"><GiArtificialHive aria-hidden /></span><span>FresherAI</span>
                </Link>
                <nav className="workspace-tabbar" aria-label="Primary navigation">
                    <NavLink to="/dashboard" end>Overview</NavLink>
                    <NavLink to="/interview">Practice</NavLink>
                    <div ref={features} className="workspace-features" onBlur={dismissOnBlur}
                        onKeyDown={event => dismissOnEscape(event, featuresTrigger, featuresOpen)}>
                        <button ref={featuresTrigger} type="button" className="workspace-features-trigger"
                            aria-controls={featuresId} aria-expanded={featuresOpen} onClick={() => toggle('features')}>
                            Features <FiChevronDown aria-hidden />
                        </button>
                        <ul id={featuresId} hidden={!featuresOpen} aria-label="Preparation tools" className="workspace-menu-panel workspace-features-panel">
                            {preparationTools.map(({ title, to, icon: Icon }) => (
                                <li key={to}><Link to={to} onClick={() => setOpenMenu(null)}><Icon aria-hidden /> {title}</Link></li>
                            ))}
                        </ul>
                    </div>
                </nav>
                <div className="workspace-topbar-actions">
                    <Link to="/billing" className="workspace-coin-link" aria-label={`${user?.interviewCoin ?? 'Unknown'} coins, open billing`}>
                        <FiCreditCard aria-hidden /><span>{user?.interviewCoin ?? '—'} coins</span>
                    </Link>
                    <div ref={account} className="workspace-account-menu" onBlur={dismissOnBlur}
                        onKeyDown={event => dismissOnEscape(event, accountTrigger, accountOpen)}>
                        <button ref={accountTrigger} type="button" className="workspace-icon-button workspace-menu-trigger"
                            aria-label="Account menu" aria-controls={accountId} aria-expanded={accountOpen}
                            onClick={() => toggle('account')}>
                            <FiMenu aria-hidden />
                        </button>
                        <section id={accountId} hidden={!accountOpen} aria-label="Account actions" className="workspace-menu-panel">
                            <header>
                                <span className="workspace-avatar" aria-hidden>{initials}</span>
                                <div><strong>{user?.name || 'Your account'}</strong>{user?.email && <span>{user.email}</span>}</div>
                            </header>
                            <div className="workspace-account-actions">
                                <Link to="/settings" onClick={() => setOpenMenu(null)}><FiSettings aria-hidden /> Settings</Link>
                                <button type="button" className="workspace-signout" onClick={() => { setOpenMenu(null); onLogout() }}><FiLogOut aria-hidden /> Sign out</button>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </header>
    )
}
