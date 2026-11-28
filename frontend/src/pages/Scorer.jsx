import ToolHeader from '../components/ToolHeader'
import SavedResumeStatus from '../components/SavedResumeStatus'
import { motion } from "motion/react"
import { useState } from 'react'
import { FiAlertCircle, FiTrendingUp, FiUploadCloud, FiUser, FiZap } from 'react-icons/fi'
import api from '../utils/axios'
import { useDispatch, useSelector } from 'react-redux'
import { setResume } from '../redux/resumeSlice'
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts"
const ScoreRing = ({ score }) => {
    const color = score >= 75 ? "#7c3aed" : score >= 50 ? "#f59e0b" : "#ef4444";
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
                <RadialBar background={{ fill: "#e5e7eb" }} dataKey="value" cornerRadius={8} />

            </RadialBarChart>

            <div className='absolute flex  items-center'>
                <span className='text-xl font-extrabold text-white leading-none'>{score}</span>
                <span className='text-[9px] text-gray-200 mt-0.5'>/100</span>
            </div>

        </div>
    )
}

const Tag = ({ text, color }) => {
    const styles = {
        purple: "bg-purple-50 text-purple-700 border-purple-200",
        red: "bg-red-50    text-red-700    border-red-200",
        green: "bg-green-50  text-green-700  border-green-200",
        yellow: "bg-yellow-50 text-yellow-700 border-yellow-200",
    };
    return (
        <div className={`text-xs px-1.5 py-1 rounded-md border font-medium ${styles[color]}`}>
            {text}

        </div>
    )
}

function Scorer({ setUser }) {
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
                <h1 className="text-xl font-extrabold">Resume Analysis</h1>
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

            <main className='max-w-6xl mx-auto px-4 py-6 sm:px-7 sm:py-9 space-y-3.5'>
                {/* header */}
                <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                    <div>
                        <p className='text-xs text-[var(--fai-muted)] tracking-widest uppercase mb-0.5'>Resume Analysis</p>
                        <h1 className='break-words text-xl font-extrabold'>{resume?.name || 'Your resume results'}</h1>

                    </div>
                    <button type="button" onClick={() => setReplacing(true)}
                        className='min-h-11 self-start rounded-xl border border-[var(--fai-line)] px-3 text-sm font-bold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]'>Re-upload</button>
                </div>

                {/* Score */}

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.05 }}
                    className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 flex flex-col items-center gap-4 sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'>
                    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

                    <div className='relative'>
                        <ScoreRing score={resume?.score} />

                    </div>
                    <div className='relative'>
                        <p className='text-white/50 text-xs mb-0.5'>Resume Score</p>
                        <p className='text-lg sm:text-xl font-bold mb-1.5 text-white'>
                            {resume.score >= 75 ? "Strong" : resume.score >= 50 ? "Average" : "Needs Work"}
                        </p>
                        <div className='flex items-center gap-1.5'>
                            <FiUser className='text-purple-400 text-xs' />
                            <span className='text-xs text-purple-300'>{resume?.suggestedRole}</span>
                        </div>

                    </div>

                </motion.div >

                {/* Weaknesses & Strengths */}
                <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>


                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.07 }}
                        className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4  sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'>
                        <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />
                        <div className='relative flex items-center gap-1.5 mb-2.5'>
                            <FiAlertCircle className='text-green-400' size={14} />
                            <span className='text-xs font-semibold text-white'>Strengths</span>
                        </div>



                        <div className='relative flex flex-wrap gap-1.5'>

                            {resume?.strengths?.map(s => <Tag key={s} text={s} color="green" />)}

                        </div>

                    </motion.div>


                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.07 }}
                        className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4  sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'>
                        <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />
                        <div className='relative flex items-center gap-1.5 mb-2.5'>
                            <FiAlertCircle className='text-yellow-400' size={14} />
                            <span className='text-xs font-semibold text-white'>Weaknesses</span>
                        </div>

                        <div className='relative flex flex-wrap gap-1.5'>

                            {resume?.weaknesses?.map(s => <Tag key={s} text={s} color="yellow" />)}

                        </div>

                    </motion.div>

                </div>

                {/* Missing Skills */}

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.09 }}
                    className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4  sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'>
                    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />
                    <div className='relative flex items-center gap-1.5 mb-2.5'>
                        <FiZap className='text-red-400' size={14} />
                        <span className='text-xs font-semibold text-white'>Missing Skills</span>
                    </div>

                    <div className='relative flex flex-wrap gap-1.5'>

                        {resume?.missingSkills?.map(s => <Tag key={s} text={s} color="red" />)}

                    </div>

                </motion.div>
                {/* Recommendations */}

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.12 }}
                    className='relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4  sm:flex-row shadow-[0_8px_32px_rgba(0,0,0,0.2)]'>
                    <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />
                    <div className='relative flex items-center gap-1.5 mb-2.5'>
                        <FiTrendingUp className='text-purple-400' size={14} />
                        <span className='text-xs font-semibold text-white'>Recommendations</span>
                    </div>

                    <div className='relative flex flex-wrap gap-1.5'>

                        {resume?.recommendations?.map(s => <Tag key={s} text={s} color="purple" />)}

                    </div>

                </motion.div>



            </main>

        </div>
    )
    //upload section
    return (
        <div className='fai-tool min-h-dvh'>
            <ToolHeader title="Resume Analysis" />


            <main className='flex justify-center px-4 py-7 sm:py-12'>

                <motion.div
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.05 }}
                    className='relative w-full max-w-xl rounded-3xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-5 shadow-sm sm:p-8'>

                    <h1 className='relative mb-1 text-[clamp(1.65rem,4vw,2.4rem)] font-extrabold leading-tight'>
                        Upload Your Resume
                    </h1>
                    <p className='relative mb-5 text-sm text-[var(--fai-muted)]'>
                        Get an ATS score and suggestions. 10 coins on success.
                    </p>


                    <label className={`relative flex flex-col items-center justify-center w-full h-40 sm:h-48 rounded-2xl border-2 border-dashed cursor-pointer transition-colors
              ${file
                            ? "border-[var(--fai-accent)] bg-[var(--fai-accent-soft)]"
                            : "border-[#bdb4f2] bg-[var(--fai-field)] hover:border-[var(--fai-accent)]"
                        }`}>
                        <FiUploadCloud className="mb-2.5 text-4xl text-[var(--fai-accent)] sm:text-5xl" aria-hidden />
                        <p className="max-w-full break-all px-3 text-center text-sm font-extrabold">
                            {file ? file.name : "Choose a PDF"}
                        </p>
                        <p className="mt-1 text-xs text-[var(--fai-muted)]">PDF only · Max 20 MB</p>

                        <input type='file'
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

                    <motion.button
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={uploadResume}
                        disabled={!file || loading} className='relative mt-4 min-h-12 w-full rounded-xl bg-[var(--fai-action)] px-4 text-sm font-extrabold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:opacity-45 disabled:cursor-not-allowed'>
                        {loading ? "Analyzing..." : "Analyze Resume"}

                    </motion.button>
                    {error && <p role="alert" className="relative mt-3 text-sm text-[var(--fai-danger)]">{error}</p>}
                    {replacing && <button type="button" onClick={() => setReplacing(false)} disabled={loading}
                        className="relative mt-3 text-sm text-[var(--fai-accent)] underline">Back to current analysis</button>}



                </motion.div>
            </main>




        </div>
    )
}

export default Scorer
