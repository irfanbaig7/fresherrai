import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { FiCreditCard, FiLogOut, FiMenu, FiMoon, FiSun } from 'react-icons/fi'
import BrandMark from './BrandMark'
import { brandName } from '../utils/brand'
import { preparationTools } from '../utils/preparationTools'
import { getTheme, setTheme, subscribeToTheme } from '../utils/theme'

export default function WorkspaceNav({ user, onLogout }) {
    const account = useRef(null)
    const accountTrigger = useRef(null)
    const accountId = useId()
    const [accountOpen, setAccountOpen] = useState(false)
    const dark = useSyncExternalStore(subscribeToTheme, getTheme) === 'dark'
    const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U'

    useEffect(() => {
        if (!accountOpen) return
        function dismiss(event) {
            if (!account.current?.contains(event.target)) setAccountOpen(false)
        }
        document.addEventListener('pointerdown', dismiss)
        return () => document.removeEventListener('pointerdown', dismiss)
    }, [accountOpen])

    function dismissOnBlur(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false)
    }

    function dismissOnEscape(event) {
        if (accountOpen && event.key === 'Escape') {
            event.preventDefault()
            setAccountOpen(false)
            accountTrigger.current?.focus()
        }
    }

    return (
        <header className="workspace-topbar">
            <div className="workspace-topbar-inner">
                <Link to="/dashboard" className="workspace-brand" aria-label={`${brandName} dashboard`}>
                    <BrandMark className="workspace-logo" /><span>{brandName}</span>
                </Link>
                <nav className="workspace-tabbar" aria-label="Primary navigation">
                    <NavLink to="/dashboard" end>Overview</NavLink>
                    <NavLink to="/interview">Practice</NavLink>
                    {preparationTools.map(({ title, compactLabel, to }) => (
                        <NavLink key={to} to={to}>
                            <span className="workspace-tab-label">{title}</span>
                            <span className="workspace-tab-label-compact">{compactLabel}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="workspace-topbar-actions">
                    <Link to="/billing" className="workspace-coin-link" aria-label={`${user?.interviewCoin ?? 'Unknown'} coins, open billing`}>
                        <FiCreditCard aria-hidden /><span>{user?.interviewCoin ?? '—'} coins</span>
                    </Link>
                    <button type="button" className="workspace-icon-button" aria-label="Dark mode" aria-pressed={dark}
                        onClick={() => setTheme(dark ? 'light' : 'dark')}>
                        {dark ? <FiMoon aria-hidden /> : <FiSun aria-hidden />}
                    </button>
                    <div ref={account} className="workspace-account-menu" onBlur={dismissOnBlur} onKeyDown={dismissOnEscape}>
                        <button ref={accountTrigger} type="button" className="workspace-icon-button workspace-menu-trigger"
                            aria-label="Account menu" aria-controls={accountId} aria-expanded={accountOpen}
                            onClick={() => setAccountOpen(open => !open)}>
                            <FiMenu aria-hidden />
                        </button>
                        <section id={accountId} hidden={!accountOpen} aria-label="Account actions" className="workspace-menu-panel">
                            <header>
                                <span className="workspace-avatar" aria-hidden>{initials}</span>
                                <div><strong>{user?.name || 'Your account'}</strong>{user?.email && <span>{user.email}</span>}</div>
                            </header>
                            <div className="workspace-account-actions">
                                <button type="button" className="workspace-signout" onClick={() => { setAccountOpen(false); onLogout() }}><FiLogOut aria-hidden /> Sign out</button>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </header>
    )
}
