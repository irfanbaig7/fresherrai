import { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiCheckCircle, FiClock, FiCode, FiFileText, FiMessageSquare, FiUploadCloud } from 'react-icons/fi'
import { startInterview } from '../../apis/interview.api'
import { setResume } from '../../redux/resumeSlice'
import api from '../../utils/axios'
import SavedResumeStatus from '../SavedResumeStatus'

const interviewTypes = [
    { id: 'technical', name: 'Technical', detail: 'Role-specific knowledge and problem solving', icon: FiCode },
    { id: 'hr', name: 'Behavioral', detail: 'Communication, teamwork and past experience', icon: FiMessageSquare },
]

function Step1setup({ user, setUser }) {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { resume } = useSelector((state) => state.resume)
    const fileInput = useRef(null)
    const [role, setRole] = useState('')
    const [experienceLevel, setExperienceLevel] = useState('fresher')
    const [type, setType] = useState('technical')
    const [useResume, setUseResume] = useState(Boolean(resume))
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [starting, setStarting] = useState(false)
    const [uploadError, setUploadError] = useState('')
    const [startError, setStartError] = useState('')
    const busy = uploading || starting
    const lowBalance = Number.isFinite(user?.interviewCoin) && user.interviewCoin < 50

    const chooseFile = (event) => {
        const selected = event.target.files[0]
        if (!selected) return
        setUploadError('')
        if (!selected.name.toLowerCase().endsWith('.pdf') || selected.size > 20 * 1024 * 1024) {
            setFile(null)
            event.target.value = ''
            setUploadError('Choose a PDF no larger than 20 MB.')
            return
        }
        setFile(selected)
    }

    const uploadResume = async () => {
        if (!file || busy) return
        setUploading(true)
        setUploadError('')
        try {
            const formData = new FormData()
            formData.append('resume', file)
            const { data } = await api.post('/api/resume/upload', formData)
            dispatch(setResume(data.data))
            setUser((previous) => ({ ...previous, interviewCoin: data.interviewCoin }))
            setFile(null)
            if (fileInput.current) fileInput.current.value = ''
        } catch (error) {
            setUploadError(error.response?.data?.message ?? 'Upload could not finish. Try again.')
        } finally {
            setUploading(false)
        }
    }

    const start = async (event) => {
        event.preventDefault()
        if (busy || lowBalance || !role.trim() || (useResume && (!resume || file))) return
        setStarting(true)
        setStartError('')
        try {
            const resumeContext = useResume ? {
                skills: resume.skills,
                experience: resume.experience,
                projects: resume.projects,
                suggestedRole: resume.suggestedRole,
            } : undefined
            const result = await startInterview({ role: role.trim(), type, experienceLevel, useResume, resume: resumeContext })
            setUser((previous) => ({ ...previous, interviewCoin: result.interviewCoin }))
            navigate(`/interview/${result.interviewId}`)
        } catch (error) {
            setStartError(error.response?.data?.message ?? 'The interview could not start. Try again.')
        } finally {
            setStarting(false)
        }
    }

    return (
        <main className="fai-tool min-h-dvh bg-[var(--fai-canvas)] px-4 py-5 text-[var(--fai-ink)] sm:px-8 sm:py-8">
            <div className="mx-auto max-w-6xl">
                <div className="flex items-center justify-between gap-2">
                    <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-[var(--fai-muted)] hover:bg-[var(--fai-accent-soft)]">
                        <FiArrowLeft aria-hidden /> Dashboard
                    </Link>
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6">
                    <aside className="p-1 sm:py-4">
                        <span className="text-sm text-[var(--fai-muted)]">
                            <FiClock className="mr-1.5 mt-0.5" aria-hidden /> 6 timed questions
                        </span>
                        <h1 className="mt-5 max-w-[16ch] text-[clamp(2rem,3.7vw,3.125rem)] font-semibold leading-tight tracking-tight">Practice your next interview</h1>
                        <p className="mt-4 text-sm leading-6 text-[var(--fai-muted)]">Pick a role and interview type. You’ll get feedback on each answer and a report at the end.</p>
                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fai-line)] pt-5">
                            <div>
                                <div className="text-xs text-[var(--fai-muted)]">Available balance</div>
                                <div className="mt-1 text-2xl font-semibold tabular-nums">{user?.interviewCoin ?? '—'} <span className="text-sm font-normal">coins</span></div>
                            </div>
                            <Link to="/billing" className="control-shape border border-[var(--fai-line)] bg-[var(--fai-surface)] px-3 py-2 text-sm font-semibold text-[var(--fai-accent)] hover:bg-[var(--fai-field)]">Get coins</Link>
                        </div>
                    </aside>
                    <form onSubmit={start} className="min-w-0 surface-panel p-5 sm:p-8">
                        <h2 className="text-2xl font-semibold tracking-tight">Interview setup</h2>
                        <div className="mt-5">
                            <label htmlFor="interview-role" className="block text-sm font-semibold">Target role</label>
                            <input id="interview-role" value={role} onChange={(event) => setRole(event.target.value)}
                                maxLength={120} required placeholder="e.g. Full Stack Developer"
                                className="mt-2 w-full rounded-xl border border-[var(--fai-field-border)] bg-[var(--fai-field)] px-3 py-3 text-base outline-none focus:border-[var(--fai-accent)] focus:ring-2 focus:ring-[var(--fai-accent)]/20" />
                            {resume?.suggestedRole && role !== resume.suggestedRole && (
                                <button type="button" onClick={() => setRole(resume.suggestedRole)} className="mt-2 text-left text-sm font-medium text-[var(--fai-accent)] underline underline-offset-2">
                                    Use suggested role: {resume.suggestedRole}
                                </button>
                            )}
                        </div>
                        <label className="mt-5 block text-sm font-semibold">
                            Experience level
                            <select value={experienceLevel} onChange={event => setExperienceLevel(event.target.value)} disabled={busy}
                                className="mt-2 block min-h-11 w-full border border-[var(--fai-field-border)] field-surface px-3">
                                <option value="fresher">Fresher or early career</option>
                                <option value="mid">Experienced</option>
                                <option value="senior">Senior</option>
                            </select>
                        </label>
                        <fieldset className="mt-5">
                            <legend className="text-sm font-semibold">Interview type</legend>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                {interviewTypes.map(({ id, name, detail, icon: Icon }) => (
                                    <label key={id} className="flex cursor-pointer gap-2 rounded-xl border border-[var(--fai-line)] p-3 has-checked:border-[var(--fai-accent)] has-checked:bg-[var(--fai-accent-soft)]">
                                        <input type="radio" name="interview-type" value={id} checked={type === id}
                                            onChange={() => setType(id)} className="mt-1 accent-[var(--fai-accent)]" />
                                        <span className="min-w-0">
                                            <span className="flex items-center gap-1.5 text-sm font-semibold"><Icon aria-hidden /> {name}</span>
                                            <span className="mt-1 block text-xs leading-5 text-[var(--fai-muted)]">{detail}</span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <div className="mt-5 rounded-xl border border-[var(--fai-line)] p-3">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold">Use resume</p>
                                    <p className="mt-1 text-xs leading-5 text-[var(--fai-muted)]">Personalize the questions with your experience.</p>
                                </div>
                                <button type="button" role="switch" aria-label="Use Resume" aria-checked={useResume} disabled={busy}
                                    onClick={() => setUseResume(!useResume)}
                                    className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 ${useResume ? 'justify-end bg-[var(--fai-accent)]' : 'bg-[var(--fai-muted)]'}`}>
                                    <span className="h-5 w-5 rounded-full bg-white" />
                                </button>
                            </div>
                            {useResume && (
                                <div className="mt-3 space-y-3 border-t border-[var(--fai-line)] pt-3">
                                    {resume && !file && <p role="status" className="flex items-center gap-2 text-sm font-medium text-[var(--fai-accent)]"><FiCheckCircle aria-hidden /> Resume Ready</p>}
                                    {!resume && <p className="empty:hidden text-sm text-[var(--fai-muted)]"><SavedResumeStatus /></p>}
                                    <div className="flex flex-wrap items-center gap-2">
                                        <input id="interview-pdf" ref={fileInput} type="file" accept=".pdf,application/pdf" className="sr-only"
                                            disabled={busy} onChange={chooseFile} />
                                        <label htmlFor="interview-pdf" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--fai-field-border)] px-3 py-2 text-sm font-medium focus-within:ring-2 hover:bg-[var(--fai-canvas)]">
                                            <FiUploadCloud aria-hidden /> {resume ? 'Replace PDF' : 'Choose PDF'}
                                        </label>
                                        <span className="text-xs text-[var(--fai-muted)]">PDF up to 20 MB</span>
                                    </div>
                                    {file && (
                                        <div className="min-w-0 rounded-xl border border-[var(--fai-field-border)] bg-[var(--fai-field)] p-3 sm:p-4">
                                            <p className="flex min-w-0 items-start gap-2 text-sm font-semibold">
                                                <FiFileText className="mt-1 shrink-0 text-[var(--fai-accent)]" aria-hidden />
                                                <span className="min-w-0 break-all">{file.name}</span>
                                            </p>
                                            <p id="interview-upload-hint" className="mt-1 text-xs text-[var(--fai-muted)]">Upload this PDF before starting the interview.</p>
                                            <button type="button" disabled={busy} className="mt-2 min-h-11 text-sm underline"
                                                onClick={() => { setFile(null); setUploadError(''); if (fileInput.current) fileInput.current.value = '' }}>
                                                Cancel upload
                                            </button>
                                            <button type="button" onClick={uploadResume} disabled={busy} aria-describedby="interview-upload-hint"
                                                className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 control-shape bg-[var(--fai-action)] px-4 py-2 text-base font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:cursor-not-allowed disabled:opacity-60">
                                                <FiUploadCloud className="shrink-0" aria-hidden /> {uploading ? 'Analyzing resume…' : 'Upload resume'}
                                            </button>
                                            <p className="mt-2 text-center text-xs text-[var(--fai-muted)]">10 coins on success</p>
                                        </div>
                                    )}
                                    {uploadError && <p role="alert" className="text-sm text-[var(--fai-danger)]">{uploadError}</p>}
                                </div>
                            )}
                        </div>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--fai-line)] pt-5">
                            <span className="text-sm text-[var(--fai-muted)]">50 coins on success</span>
                            <button type="submit" disabled={busy || lowBalance || !role.trim() || (useResume && (!resume || Boolean(file)))}
                                className="inline-flex w-full items-center justify-center gap-2 control-shape bg-[var(--fai-action)] px-5 py-3 text-sm font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                                {starting ? 'Preparing questions…' : 'Start Interview'} <FiArrowRight aria-hidden />
                            </button>
                            {startError && <p role="alert" className="w-full text-sm text-[var(--fai-danger)]">{startError}</p>}
                            {lowBalance && <p className="w-full text-sm text-[var(--fai-muted)]">
                                You need 50 coins to start an interview. <Link to="/billing" className="font-semibold text-[var(--fai-accent)] underline">View coin options</Link>
                            </p>}
                        </div>
                    </form>
                </div>
            </div>
        </main>
    )
}

export default Step1setup
