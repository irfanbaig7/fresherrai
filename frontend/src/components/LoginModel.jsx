import { useEffect, useRef, useState } from 'react'
import { FiX } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'
import BrandMark from './BrandMark'
import { signInWithPopup } from '@firebase/auth'
import { getGoogleSignIn, isFirebaseConfigured } from '../utils/firebase'
import { waitForSession } from '../apis/user.api'
import api from '../utils/axios'
import { brandName } from '../utils/brand'

const googleSignInErrors = {
    'auth/configuration-not-found': 'Firebase Authentication has not been set up for this project.',
    'auth/operation-not-allowed': 'Google sign-in is not enabled in Firebase Authentication.',
    'auth/unauthorized-domain': 'This domain is not authorized in Firebase Authentication.',
    'auth/popup-blocked': 'Allow pop-ups for this site and try again.',
}

export default function LoginModel({ onClose, onSignIn }) {
    const dialog = useRef(null)
    const request = useRef(null)
    const [signInError, setSignInError] = useState('')
    const [stage, setStage] = useState(null)
    const [googleUser, setGoogleUser] = useState(null)

    useEffect(() => {
        const modal = dialog.current
        modal.showModal()
        return () => {
            request.current?.abort()
            if (modal.open) modal.close()
        }
    }, [])

    function close() {
        request.current?.abort()
        onClose()
    }

    async function handleGoogleAuth() {
        if (!isFirebaseConfigured || request.current) return
        const controller = new AbortController()
        request.current = controller
        let verifiedUser = googleUser
        setSignInError('')
        try {
            if (!verifiedUser) {
                setStage('google')
                const { auth, provider } = getGoogleSignIn()
                const result = await signInWithPopup(auth, provider)
                if (controller.signal.aborted) return
                verifiedUser = result.user
                setGoogleUser(verifiedUser)
            }

            setStage('session')
            await waitForSession(controller.signal)
            const token = await verifiedUser.getIdToken()
            const response = await api.post('/api/auth/login', { token }, {
                signal: controller.signal,
                timeout: 20_000,
            })
            if (controller.signal.aborted) return
            if (response.data?.success !== true || !response.data.user) throw new Error('Unexpected sign-in response.')
            onSignIn(response.data.user)
        } catch (error) {
            if (controller.signal.aborted || error.code === 'auth/popup-closed-by-user') return
            if (verifiedUser) {
                if (error.response?.status === 401) setGoogleUser(null)
                setSignInError('Could not open your workspace. Please try again.')
            } else {
                setSignInError(googleSignInErrors[error.code] ?? 'Google sign-in failed. Please try again.')
            }
        } finally {
            request.current = null
            if (!controller.signal.aborted) setStage(null)
        }
    }

    return (
        <dialog ref={dialog} className="fai-login" aria-labelledby="login-heading"
            onCancel={(event) => { event.preventDefault(); close() }}
            onClick={(event) => { if (event.target === event.currentTarget) close() }}>
            <section className="relative p-6 sm:p-8">
                <button type="button" onClick={close} aria-label="Close sign-in"
                    className="absolute right-3 top-3 grid size-11 place-items-center rounded-xl text-[var(--fai-muted)] hover:bg-[var(--fai-accent-soft)]">
                    <FiX size={21} aria-hidden />
                </button>
                <BrandMark className="size-12" />
                <h2 id="login-heading" className="mt-4 text-[clamp(1.5rem,4vw,2rem)] font-semibold leading-tight tracking-tight">Sign in to {brandName}</h2>
                <p className="mt-2 text-[.95rem] text-[var(--fai-muted)]">Access your interviews, resume, and learning plans.</p>
                <button type="button" onClick={handleGoogleAuth} disabled={!isFirebaseConfigured || Boolean(stage)}
                    className="mt-6 flex control-shape min-h-12 w-full items-center justify-center gap-3 border border-[var(--fai-line)] bg-[var(--fai-field)] px-3 py-2 text-[.95rem] font-semibold hover:bg-[var(--fai-accent-soft)] disabled:cursor-not-allowed disabled:opacity-60">
                    <FcGoogle size={20} aria-hidden />
                    <span role="status">{stage === 'google' ? 'Connecting to Google…' : stage === 'session' ? 'Opening your workspace…' : googleUser ? 'Try again' : 'Continue with Google'}</span>
                </button>
                {!isFirebaseConfigured && <p className="mt-3 text-sm text-[var(--fai-muted)]">Google sign-in is unavailable until Firebase is configured.</p>}
                {signInError && <p role="alert" className="mt-3 rounded-lg bg-[var(--fai-danger-bg)] p-3 text-sm text-[var(--fai-danger)]">{signInError}</p>}
            </section>
        </dialog>
    )
}
