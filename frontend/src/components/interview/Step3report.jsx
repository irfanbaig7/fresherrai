import { useRef } from 'react'
import { FiArrowLeft, FiCheck, FiTrendingUp, FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import DownloadBtn from '../resume/DownloadBtn'
function Step3report({ report, setUser }) {
  const reportRef = useRef(null)
  return (
    <div className="min-h-dvh bg-[var(--fai-canvas)] px-3 py-4 text-[var(--fai-ink)] sm:px-5 sm:py-7">

      <div
        className="mx-auto w-full max-w-5xl overflow-hidden surface-panel">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--fai-line)] px-4 py-5 sm:px-8">

          <div>
            <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-2 control-shape bg-[var(--fai-accent-soft)] px-3 text-[var(--fai-accent)]">
              <FiArrowLeft size={14} />
              <span className="text-sm font-semibold">Back</span>

            </Link>

            <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-semibold tracking-tight">Interview report</h1>

            <p className="mb-3 mt-1.5 text-sm text-[var(--fai-muted)]">
              Scores and feedback from your practice session
            </p>

            <DownloadBtn
              docRef={reportRef}
              setUser={setUser}
            />
          </div>


        </div>


        <div className="print-report min-w-0 p-4 sm:p-8" ref={reportRef}>
          <dl className='report-scorecard grid grid-cols-2 gap-4 rounded-xl border border-[var(--fai-line)] p-4 sm:grid-cols-[1.5fr_1fr_1fr] sm:p-6'>
            <div className='col-span-2 sm:col-span-1'>
              <dt className='text-sm text-[var(--fai-muted)]'>Overall score</dt>
              <dd className='mt-2 text-5xl font-semibold leading-none text-[var(--fai-accent)]'>{report.overallScore}<span className='text-base text-[var(--fai-muted)]'> / 100</span></dd>
            </div>
            <div>
              <dt className='text-sm text-[var(--fai-muted)]'>Questions</dt>
              <dd className='mt-2 text-xl font-semibold'>{report.questions.length}</dd>
            </div>
            <div>
              <dt className='text-sm text-[var(--fai-muted)]'>Status</dt>
              <dd className='mt-2 text-xl font-semibold'>Completed</dd>
            </div>
          </dl>

          <div className='mt-6 surface-panel p-4 sm:p-6'>
            <h3 className="text-lg font-semibold text-[var(--fai-ink)]">
              Interview summary
            </h3>

            <p className="mt-3 text-sm leading-7 text-[var(--fai-muted)]">
              {report.summary}
            </p>

          </div>

          <div className='grid lg:grid-cols-2 gap-5 mt-6'>

            <div className='surface-panel p-4 sm:p-6'>

              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-lg bg-[var(--fai-accent-soft)] text-[var(--fai-positive)] control-shape flex items-center justify-center'>
                  <FiTrendingUp className='text-[var(--fai-ink)]' size={16} />
                </div>
                <h2 className="text-lg font-semibold text-[var(--fai-ink)]">
                  Strengths
                </h2>
              </div>

              <div className='mt-5 space-y-3'>
                {report.strengths?.length >0 ? (
                  report.strengths?.map((s)=>(
                    <div key={s} className='flex items-start gap-3 rounded-xl field-surface border border-[var(--fai-line)] p-3'>
                      <div className='w-6 h-6 rounded-full bg-[var(--fai-accent-soft)] text-[var(--fai-positive)] control-shape flex items-center justify-center flex-shrink-0 text-xs'><FiCheck size={16}/></div>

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


           <div className='surface-panel p-4 sm:p-6'>

              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-lg bg-[var(--fai-danger-bg)] text-[var(--fai-danger)] control-shape flex items-center justify-center'>
                  <FiX className='text-[var(--fai-ink)]' size={16} />
                </div>
                <h2 className="text-lg font-semibold text-[var(--fai-ink)]">
                  Areas to improve
                </h2>
              </div>

              <div className='mt-5 space-y-3'>
                {report.weaknesses?.length >0 ? (
                  report.weaknesses?.map((s)=>(
                    <div key={s} className='flex items-start gap-3 rounded-xl field-surface border border-[var(--fai-line)] p-3'>
                      <div className='w-6 h-6 rounded-full bg-[var(--fai-danger-bg)] text-[var(--fai-danger)] control-shape flex items-center justify-center flex-shrink-0 text-xs'><FiX size={16} aria-hidden /></div>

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

          <div className='mt-6 surface-panel p-4 sm:p-6'>
          <h3 className="text-lg font-semibold text-[var(--fai-ink)]">
                Recommendations
              </h3>


              <div className='mt-5 space-y-3'>
                {
                  report.recommendations?.length > 0 ? (
                    report.recommendations?.map((r, i)=>(
                      <div key={i} className='flex items-start gap-3 rounded-xl field-surface border p-4'>
                        <div className='w-7 h-7 rounded-full bg-[var(--fai-accent-soft)] text-[var(--fai-accent)] control-shape flex items-center justify-center font-semibold flex-shrink-0 text-sm'>{i+1}</div>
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
             <h3 className="mb-5 text-xl font-semibold text-[var(--fai-ink)]">
                Feedback by question
              </h3>

              <div className='space-y-5'>
                {report.questions?.map((item,index)=>(
                  <div key={index} className='surface-panel p-4 sm:p-6'>
                    <div>
                      <span className='text-xs text-[var(--fai-muted)]'>
                        Question {index+1}

                      </span>
                      <h4 className='mt-2.5 text-base font-semibold text-[var(--fai-ink)] leading-7'>{item.question}</h4>
                    </div>

                    <div className='mt-6'>
                      <p className='text-xs text-[var(--fai-muted)]'>Your answer</p>
                      <p className='mt-2.5 text-sm leading-6 text-[var(--fai-muted)]'>
                        {item.userAnswer || "No answer submitted"}
                      </p>
                    </div>

                    <div className='mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3'>
                      <div className='rounded-xl field-surface p-3'>
                      <p className='text-xs text-[var(--fai-muted)]'>Score</p>
                      <h5 className='mt-2 text-xl font-semibold text-[var(--fai-ink)]'>
                        {item.feedback?.score ?? 0}
                      </h5>
                      
                      </div>

                      <div className='rounded-xl field-surface p-3'>
                      <p className='text-xs text-[var(--fai-muted)]'>Clarity</p>
                      <h5 className='mt-2 text-xl font-semibold text-[var(--fai-ink)]'>
                        {item.feedback?.clarity ?? 0}
                      </h5>
                      
                      </div>

                      <div className='rounded-xl field-surface p-3'>
                      <p className='text-xs text-[var(--fai-muted)]'>Relevance</p>
                      <h5 className='mt-2 text-xl font-semibold text-[var(--fai-ink)]'>
                        {item.feedback?.relevance ?? 0}
                      </h5>
                      
                      </div>

                      <div className='rounded-xl field-surface p-3'>
                      <p className='text-xs text-[var(--fai-muted)]'>Communication</p>
                      <h5 className='mt-2 text-xl font-semibold text-[var(--fai-ink)]'>
                        {item.feedback?.communication ?? 0}
                      </h5>
                      
                      </div>
                    </div>

                    <div className='feedback-note mt-6 py-2'>
                      <p className='text-xs font-semibold text-[var(--fai-positive)]'>Coach feedback</p>
                      <p className='mt-2 text-sm leading-6 text-[var(--fai-muted)]'>
                        {item.feedback?.feedback || "No feedback available."}
                      </p>
                    </div>


                    {item.feedback?.improvements?.length > 0 && (
                      <div className='mt-6'>
                         <h5 className="text-sm font-semibold text-[var(--fai-ink)]">
                          Suggested improvements
                        </h5>
                        <div className='mt-3.5 space-y-2.5'>
                          {item.feedback?.improvements?.map((item, i)=>(
                            <div key={i} className='rounded-lg field-surface border border-[var(--fai-line)] p-3'>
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

      </div>
    </div>
  )
}

export default Step3report
