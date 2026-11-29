import { useRef } from 'react'
import { motion } from "motion/react"
import { FiArrowLeft, FiAward, FiCheck, FiTarget, FiTrendingUp, FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import DownloadBtn from '../resume/DownloadBtn'
function Step3report({ report, setUser }) {
  const reportRef = useRef(null)
  return (
    <div className="min-h-dvh bg-[var(--fai-canvas)] px-3 py-4 text-[var(--fai-ink)] sm:px-5 sm:py-7">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-5xl overflow-hidden clay-panel">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--fai-line)] px-4 py-5 sm:px-8">

          <div>
            <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 clay-button bg-[var(--fai-accent-soft)] px-3 text-[var(--fai-accent)]">
              <FiArrowLeft size={14} />
              <span className="text-sm font-bold">Back</span>

            </Link>

            <h1 className="mt-3 text-[clamp(1.9rem,4vw,3rem)] font-extrabold tracking-tight">Interview Report</h1>

            <p className="mb-3 mt-1.5 text-sm text-[var(--fai-muted)]">
              AI Generated Performance Analysis
            </p>

            <DownloadBtn
              docRef={reportRef}
              setUser={setUser}
            />
          </div>

          <div className='hidden md:flex items-center gap-2.5 clay-chip bg-[var(--clay-mint)] px-4 py-2.5'>
            <FiAward className="text-[var(--clay-positive)]" size={16} />

            <span className='text-sm text-[var(--fai-ink)]'>Completed</span>
          </div>

        </div>


        <div className="clay-report-content min-w-0 p-4 sm:p-8" ref={reportRef}>
          <div className='grid md:grid-cols-3 gap-5'>
            <div className='clay-panel p-6'>

              <div className='w-10 h-10 rounded-xl bg-[var(--fai-accent-soft)] text-[var(--fai-accent)] clay-button flex items-center justify-center'>
                <FiTarget size={18} />
              </div>

              <p className='mt-5 text-[var(--fai-muted)] text-xs'>Overall Score</p>

              <h2 className='mt-2 text-4xl font-bold text-[var(--fai-ink)]'>
                {report.overallScore}

                <span className='text-lg text-[var(--fai-muted)]'>/100</span>
              </h2>


            </div>

            <div className='clay-panel p-6'>
              <div className='w-10 h-10 rounded-xl bg-[var(--fai-accent-soft)] text-[var(--fai-accent)] clay-button flex items-center justify-center'>
                <FiTrendingUp size={18} />
              </div>

              <p className='mt-5 text-[var(--fai-muted)] text-xs'>Questions</p>

              <h2 className='mt-2 text-4xl font-bold text-[var(--fai-ink)]'>{report.questions.length}</h2>
            </div>


            <div className='clay-panel p-6'>
              <div className='w-10 h-10 rounded-xl bg-[var(--fai-accent-soft)] text-[var(--fai-accent)] clay-button flex items-center justify-center'>
                <FiAward size={18} />
              </div>

              <p className='mt-5 text-[var(--fai-muted)] text-xs'>Status</p>

              <h2 className='mt-2 text-2xl font-bold text-[var(--fai-ink)]'>Completed</h2>
            </div>


          </div>

          <div className='mt-6 clay-panel p-6'>
            <h3 className="text-lg font-semibold text-[var(--fai-ink)]">
              Interview Summary
            </h3>

            <p className="mt-3 text-sm leading-7 text-[var(--fai-muted)]">
              {report.summary}
            </p>

          </div>

          <div className='grid lg:grid-cols-2 gap-5 mt-6'>

            <div className='clay-panel clay-mint p-6'>

              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-lg bg-[var(--clay-mint)] text-[var(--clay-positive)] clay-button flex items-center justify-center'>
                  <FiTrendingUp className='text-[var(--fai-ink)]' size={16} />
                </div>
                <h2 className="text-lg font-semibold text-[var(--fai-ink)]">
                  Strengths
                </h2>
              </div>

              <div className='mt-5 space-y-3'>
                {report.strengths?.length >0 ? (
                  report.strengths?.map((s)=>(
                    <div key={s} className='flex items-start gap-3 rounded-xl clay-well border p-3.5'>
                      <div className='w-6 h-6 rounded-full bg-[var(--clay-mint)] text-[var(--clay-positive)] clay-button flex items-center justify-center flex-shrink-0 text-xs'><FiCheck size={16}/></div>

                      <p className='text-sm text-[var(--fai-muted)] leading-6'>{s}</p>
                      </div>
                  ))

                ):(
                  <p className="text-[var(--fai-muted)] text-sm">
                      No strengths available.
                    </p>
                )}
              </div>



            </div>


           <div className='clay-panel clay-peach p-6'>

              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-lg bg-[var(--fai-danger-bg)] text-[var(--fai-danger)] clay-button flex items-center justify-center'>
                  <FiX className='text-[var(--fai-ink)]' size={16} />
                </div>
                <h2 className="text-lg font-semibold text-[var(--fai-ink)]">
                  Areas to Improve
                </h2>
              </div>

              <div className='mt-5 space-y-3'>
                {report.weaknesses?.length >0 ? (
                  report.weaknesses?.map((s)=>(
                    <div key={s} className='flex items-start gap-3 rounded-xl clay-well border p-3.5'>
                      <div className='w-6 h-6 rounded-full bg-[var(--fai-danger-bg)] text-[var(--fai-danger)] clay-button flex items-center justify-center flex-shrink-0 text-xs'>!</div>

                      <p className='text-sm text-[var(--fai-muted)] leading-6'>{s}</p>
                      </div>
                  ))

                ):(
                  <p className="text-[var(--fai-muted)] text-sm">
                      No weaknesses found.
                    </p>
                )}
              </div>



            </div>
          </div>

          <div className='mt-6 clay-panel p-6'>
          <h3 className="text-lg font-semibold text-[var(--fai-ink)]">
                Recommendations
              </h3>


              <div className='mt-5 space-y-3'>
                {
                  report.recommendations?.length > 0 ? (
                    report.recommendations?.map((r, i)=>(
                      <div key={i} className='flex items-start gap-3.5 rounded-xl clay-well border p-4'>
                        <div className='w-7 h-7 rounded-full bg-[var(--fai-accent-soft)] text-[var(--fai-accent)] clay-button flex items-center justify-center font-semibold flex-shrink-0 text-sm'>{i+1}</div>
                        <p className='text-sm text-[var(--fai-muted)] leading-6'>{r}</p>
                        </div>
                    ))

                  ):(
                    <p className="text-[var(--fai-muted)] text-sm">
                    No recommendations available.</p>
                  )
                }
              </div>
          </div>


          <div className='mt-8'>
             <h3 className="mb-5 text-xl font-bold text-[var(--fai-ink)]">
                Question Wise Analysis
              </h3>

              <div className='space-y-5'>
                {report.questions?.map((item,index)=>(
                  <div key={index} className='clay-panel p-6'>
                    <div>
                      <span className='text-[11px] uppercase tracking-widest text-[var(--fai-muted)]'>
                        Question {index+1}

                      </span>
                      <h4 className='mt-2.5 text-base font-semibold text-[var(--fai-ink)] leading-7'>{item.question}</h4>
                    </div>

                    <div className='mt-6'>
                      <p className='text-[11px] uppercase tracking-widest text-[var(--fai-muted)]'> Your Answer</p>
                      <p className='mt-2.5 text-sm leading-6 text-[var(--fai-muted)]'>
                        {item.userAnswer || "No answer submitted"}
                      </p>
                    </div>

                    <div className='grid md:grid-cols-4 gap-3.5 mt-6'>
                      <div className='rounded-xl clay-well p-3.5'>
                      <p className='text-xs text-[var(--fai-muted)]'>Score</p>
                      <h5 className='mt-2 text-xl font-bold text-[var(--fai-ink)]'>
                        {item.feedback?.score ?? 0}
                      </h5>
                      
                      </div>

                      <div className='rounded-xl clay-well p-3.5'>
                      <p className='text-xs text-[var(--fai-muted)]'>Clarity</p>
                      <h5 className='mt-2 text-xl font-bold text-[var(--fai-ink)]'>
                        {item.feedback?.clarity ?? 0}
                      </h5>
                      
                      </div>

                      <div className='rounded-xl clay-well p-3.5'>
                      <p className='text-xs text-[var(--fai-muted)]'>Relevance</p>
                      <h5 className='mt-2 text-xl font-bold text-[var(--fai-ink)]'>
                        {item.feedback?.relevance ?? 0}
                      </h5>
                      
                      </div>

                      <div className='rounded-xl clay-well p-3.5'>
                      <p className='text-xs text-[var(--fai-muted)]'>Communication</p>
                      <h5 className='mt-2 text-xl font-bold text-[var(--fai-ink)]'>
                        {item.feedback?.communication ?? 0}
                      </h5>
                      
                      </div>
                    </div>

                    <div className='mt-6 rounded-xl border border-green-500/20 bg-green-500/5 p-4.5'>
                    <p className='text-[11px] uppercase tracking-widest text-[var(--clay-positive)]'>AI Feedback</p>
                    <p className='mt-2.5 text-sm leading-6 text-[var(--fai-muted)]'>{item.feedback?.feedback ||
                          "No feedback available."}</p>
                    </div>


                    {item.feedback?.improvements?.length > 0 && (
                      <div className='mt-6'>
                         <h5 className="text-sm font-semibold text-[var(--fai-ink)]">
                          Suggested Improvements
                        </h5>
                        <div className='mt-3.5 space-y-2.5'>
                          {item.feedback?.improvements?.map((item, i)=>(
                            <div key={i} className='rounded-lg clay-well border p-3.5'>
                              <p className='text-sm text-[var(--fai-muted)]'>
                               • {item}
                              </p>
                            </div>
                          ))}
                        </div>

                      </div>
                    )}

                  </div>
                ))}
              </div>
          </div>

        </div>

      </motion.div>
    </div>
  )
}

export default Step3report
