import { useDispatch, useSelector } from 'react-redux'
import { loadResume } from '../redux/resumeSlice'

export default function SavedResumeStatus() {
    const dispatch = useDispatch()
    const status = useSelector(state => state.resume.status)
    if (status === 'loading') return <span role="status">Checking for your saved resume…</span>
    if (status !== 'error') return null

    return <span role="status">
        Your saved resume could not be loaded.{' '}
        <button type="button" onClick={() => dispatch(loadResume())}
            className="min-h-11 font-semibold text-[var(--fai-accent)] underline">Try again</button>
    </span>
}
