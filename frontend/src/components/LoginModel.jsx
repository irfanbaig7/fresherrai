import { useEffect, useRef, useState } from 'react'
import { FiX } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'
import { GiArtificialHive } from 'react-icons/gi'
import { signInWithPopup } from 'firebase/auth'
import { getGoogleSignIn, isFirebaseConfigured } from '../utils/firebase'
import api from '../utils/axios'

const googleSignInErrors = {
    'auth/configuration-not-found': 'Firebase Authentication has not been set up for this project.',
    'auth/operation-not-allowed': 'Google sign-in is not enabled in Firebase Authentication.',
    'auth/unauthorized-domain': 'This domain is not authorized in Firebase Authentication.',
    'auth/popup-blocked': 'Allow pop-ups for this site and try again.',
}

export default function LoginModel({ onClose, setUser }) {
    const dialog = useRef(null)
    const [signInError, setSignInError] = useState('')
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        const modal = dialog.current
        modal.showModal()
        return () => { if (modal.open) modal.close() }
    }, [])

    async function handleGoogleAuth() {
        if (!isFirebaseConfigured || busy) return
        setBusy(true)
        setSignInError('')
        try {
            const { auth, provider } = getGoogleSignIn()
            const result = await signInWithPopup(auth, provider)
            const token = await result.user.getIdToken()
            const response = await api.post('/api/auth/login', { token })
            setUser(response.data.user)
            onClose()
        } catch (error) {
            if (error.code !== 'auth/popup-closed-by-user') {
                setSignInError(googleSignInErrors[error.code] ?? 'Google sign-in failed. Please try again.')
            }
        } finally {
            setBusy(false)
        }
    }

    return (
        <dialog ref={dialog} className="fai-login" aria-labelledby="login-heading"
            onCancel={(event) => { event.preventDefault(); onClose() }}
            onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
            <section className="relative p-6 sm:p-8">
                <button type="button" onClick={onClose} aria-label="Close sign-in"
                    className="absolute right-3 top-3 grid size-11 place-items-center rounded-xl text-[var(--fai-muted)] hover:bg-[var(--fai-accent-soft)]">
                    <FiX size={21} aria-hidden />
                </button>
                <span className="grid size-12 place-items-center rounded-xl bg-[var(--fai-accent-soft)] text-2xl text-[var(--fai-accent)]"><GiArtificialHive aria-hidden /></span>
                <h2 id="login-heading" className="mt-4 text-[clamp(1.5rem,4vw,2rem)] font-extrabold leading-tight tracking-tight">Sign in to FresherAI</h2>
                <p className="mt-2 text-[.95rem] text-[var(--fai-muted)]">Access your interviews, resume, and learning plans.</p>
                <button type="button" onClick={handleGoogleAuth} disabled={!isFirebaseConfigured || busy}
                    className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--fai-line)] bg-[var(--fai-field)] px-3 py-2 text-[.95rem] font-extrabold hover:bg-[var(--fai-accent-soft)] disabled:cursor-not-allowed disabled:opacity-60">
                    <FcGoogle size={20} aria-hidden /> {busy ? 'Connecting to Google…' : 'Continue with Google'}
                </button>
                {!isFirebaseConfigured && <p className="mt-3 text-sm text-[var(--fai-muted)]">Google sign-in is unavailable until Firebase is configured.</p>}
                {signInError && <p role="alert" className="mt-3 rounded-lg bg-[var(--fai-danger-bg)] p-3 text-sm text-[var(--fai-danger)]">{signInError}</p>}
            </section>
        </dialog>
    )
}
