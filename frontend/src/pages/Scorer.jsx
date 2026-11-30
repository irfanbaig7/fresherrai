import ToolHeader from '../components/ToolHeader'
import SavedResumeStatus from '../components/SavedResumeStatus'
import { useRef, useState } from 'react'
import { FiAlertCircle, FiTrendingUp, FiUploadCloud, FiUser, FiZap } from 'react-icons/fi'
import api from '../utils/axios'
import { useDispatch, useSelector } from 'react-redux'
import { setResume } from '../redux/resumeSlice'
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts"
const ScoreRing = ({ score }) => {
    const color = score >= 75 ? "var(--fai-accent)" : score >= 50 ? "var(--fai-warning)" : "var(--fai-danger)";
    return (
        <div className='relative flex items-center justify-center'>
            <RadialBarChart
                width={110}
                height={110}
                cx={55}
                cy={55}
                innerRadius={40}
                outerRadius={53}
                startAngle={90}
                endAngle={-270}
                data={[{ value: score, fill: color }]}
                barSize={8}
            >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar isAnimationActive={false} background={{ fill: "var(--fai-line)" }} dataKey="value" cornerRadius={8} />

            </RadialBarChart>

            <div className='absolute flex items-baseline gap-0.5 tabular-nums'>
                <span className='text-xl font-semibold text-[var(--fai-ink)] leading-none'>{score}</span>
                <span className='text-xs text-[var(--fai-muted)] mt-0.5'>/100</span>
            </div>

        </div>
    )
}

const Tag = ({ text, color }) => {
    const styles = {
        neutral: "bg-[var(--fai-field)] text-[var(--fai-muted)] border-[var(--fai-line)]",
        danger: "bg-[var(--fai-danger-bg)] text-[var(--fai-danger)] border-[var(--fai-line)]",
        positive: "bg-[var(--fai-accent-soft)] text-[var(--fai-positive)] border-[var(--fai-line)]",
        warning: "bg-[var(--fai-warning-bg)] text-[var(--fai-warning)] border-[var(--fai-line)]",
    };
    return (
        <div className={`text-xs px-1.5 py-1 rounded-md border font-medium ${styles[color]}`}>
            {text}

        </div>
    )
}

function Scorer({ setUser }) {
    const fileInput = useRef(null)
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [replacing, setReplacing] = useState(false)
    const dispatch = useDispatch()
    const { resume, status } = useSelector((state) => state.resume)

    if (!resume && status !== 'ready') return (
        <div className="fai-tool min-h-dvh">
            <ToolHeader title="Resume Analysis" />
            <main className="mx-auto max-w-xl px-4 py-7 sm:py-12">
                <h1 className="text-xl font-semibold">Resume Analysis</h1>
                <p className="mt-2 text-sm text-[var(--fai-muted)]"><SavedResumeStatus /></p>
            </main>
        </div>
    )

    const uploadResume = async () => {
        if (!file || loading) return
        setLoading(true)
        setError('')
        try {
            const formData = new FormData()
            formData.append("resume", file)
            const { data } = await api.post("/api/resume/upload", formData)
            dispatch(setResume(data.data))
            setUser((previous) => ({ ...previous, interviewCoin: data.interviewCoin }))
            setFile(null)
            setReplacing(false)
        } catch (error) {
            setError(error.response?.data?.message ?? 'Resume analysis could not finish. Try again.')
        } finally {
            setLoading(false)
        }
    }
    // scorer section

    if (resume && !replacing) return (
        <div className='fai-tool min-h-dvh'>
            <ToolHeader title="Resume Analysis" />

            <main className='max-w-6xl mx-auto px-4 py-6 sm:px-7 sm:py-9 space-y-4'>
                {/* header */}
                <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                    <div>
                        <h1 className='break-words text-xl font-semibold'>{resume?.name || 'Your resume results'}</h1>

                    </div>
                    <button type="button" onClick={() => setReplacing(true)}
                        className='min-h-11 self-start rounded-xl border border-[var(--fai-line)] px-3 text-sm font-semibold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]'>Re-upload</button>
                </div>

                {/* Score */}

                <div className='surface-panel surface-tint flex items-center gap-4 p-4 sm:p-5'>

                    <div className='relative'>
                        <ScoreRing score={resume?.score} />

                    </div>
                    <div className='relative'>
                        <p className='text-[var(--fai-muted)] text-xs mb-0.5'>Resume score</p>
                        <p className='text-lg sm:text-xl font-semibold mb-1.5 text-[var(--fai-ink)]'>
                            {resume.score >= 75 ? "Strong" : resume.score >= 50 ? "Average" : "Needs work"}
                        </p>
                        <div className='flex items-center gap-1.5'>
                            <FiUser className='text-[var(--fai-accent)] text-xs' />
                            <span className='text-xs text-[var(--fai-accent)]'>{resume?.suggestedRole}</span>
                        </div>

                    </div>

                </div>

                {/* Weaknesses & Strengths */}
                <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>


                    <div className='surface-panel p-4 sm:p-5'>
                        <div className='mb-3 flex items-center gap-2'>
                            <FiAlertCircle className='text-[var(--fai-positive)]' size={14} />
                            <span className='text-xs font-semibold text-[var(--fai-ink)]'>Strengths</span>
                        </div>



                        <div className='flex flex-wrap gap-2'>

                            {resume?.strengths?.map(s => <Tag key={s} text={s} color="positive" />)}

                        </div>

                    </div>


                    <div className='surface-panel p-4 sm:p-5'>
                        <div className='mb-3 flex items-center gap-2'>
                            <FiAlertCircle className='text-[var(--fai-warning)]' size={14} />
                            <span className='text-xs font-semibold text-[var(--fai-ink)]'>Weaknesses</span>
                        </div>

                        <div className='flex flex-wrap gap-2'>

                            {resume?.weaknesses?.map(s => <Tag key={s} text={s} color="warning" />)}

                        </div>

                    </div>

                </div>

                {/* Missing skills */}

                <div className='surface-panel p-4 sm:p-5'>
                    <div className='mb-3 flex items-center gap-2'>
                        <FiZap className='text-[var(--fai-danger)]' size={14} />
                        <span className='text-xs font-semibold text-[var(--fai-ink)]'>Missing Skills</span>
                    </div>

                    <div className='flex flex-wrap gap-2'>

                        {resume?.missingSkills?.map(s => <Tag key={s} text={s} color="danger" />)}

                    </div>

                </div>
                {/* Recommendations */}

                <div className='surface-panel p-4 sm:p-5'>
                    <div className='mb-3 flex items-center gap-2'>
                        <FiTrendingUp className='text-[var(--fai-accent)]' size={14} />
                        <span className='text-xs font-semibold text-[var(--fai-ink)]'>Recommendations</span>
                    </div>

                    <div className='flex flex-wrap gap-2'>

                        {resume?.recommendations?.map(s => <Tag key={s} text={s} color="neutral" />)}

                    </div>

                </div>



            </main>

        </div>
    )
    //upload section
    return (
        <div className='fai-tool min-h-dvh'>
            <ToolHeader title="Resume Analysis" />


            <main className='flex justify-center px-4 py-7 sm:py-12'>

                <div className='relative w-full max-w-xl surface-panel p-5 sm:p-8'>

                    <h1 className='relative mb-1 text-[clamp(1.65rem,4vw,2.4rem)] font-semibold leading-tight'>
                        Upload your resume
                    </h1>
                    <p className='relative mb-5 text-sm text-[var(--fai-muted)]'>
                        Get an ATS score and suggestions. 10 coins on success.
                    </p>


                    <label className={`relative flex flex-col items-center justify-center w-full h-40 sm:h-48 rounded-2xl border-2 border-dashed cursor-pointer transition-colors
              ${file
                            ? "border-[var(--fai-accent)] bg-[var(--fai-accent-soft)]"
                            : "border-[var(--fai-field-border)] bg-[var(--fai-field)] hover:border-[var(--fai-accent)]"
                        }`}>
                        <FiUploadCloud className="mb-2.5 text-2xl text-[var(--fai-muted)]" aria-hidden />
                        <p className="max-w-full break-all px-3 text-center text-sm font-semibold">
                            {file ? file.name : "Choose a PDF"}
                        </p>
                        <p className="mt-1 text-xs text-[var(--fai-muted)]">PDF only · Max 20 MB</p>

                        <input type='file' ref={fileInput}
                            accept='.pdf'
                            className='sr-only'
                            disabled={loading}
                            onChange={(event) => {
                                const selected = event.target.files[0]
                                if (!selected) return
                                if (!selected.name.toLowerCase().endsWith('.pdf') || selected.size > 20 * 1024 * 1024) {
                                    setFile(null)
                                    setError('Choose a PDF no larger than 20 MB.')
                                    event.target.value = ''
                                    return
                                }
                                setFile(selected)
                                setError('')
                            }}
                        />
                    </label>

                    <button


                        onClick={uploadResume}
                        disabled={!file || loading} className='relative mt-4 min-h-12 w-full control-shape bg-[var(--fai-action)] px-4 text-sm font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:opacity-45 disabled:cursor-not-allowed'>
                        {loading ? "Analyzing..." : "Analyze Resume"}

                    </button>
                    {error && <p role="alert" className="relative mt-3 text-sm text-[var(--fai-danger)]">{error}</p>}
                    {(replacing || file) && <button type="button" onClick={() => {
                        if (fileInput.current) fileInput.current.value = ''
                        setFile(null)
                        setError('')
                        setReplacing(false)
                    }} disabled={loading}
                        className="relative mt-3 text-sm text-[var(--fai-accent)] underline">Cancel upload</button>}



                </div>
            </main>




        </div>
    )
}

export default Scorer
