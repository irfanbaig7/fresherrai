import { useRef } from 'react'
import { FiArrowLeft, FiCheck, FiTrendingUp, FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import DownloadBtn from '../resume/DownloadBtn'
import QuestionFeedback, { CodeBlock } from './QuestionFeedback'
function Step3report({ report }) {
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
              Practice assessment for interview preparation. Your score does not predict a hiring decision.
            </p>

            <DownloadBtn
              docRef={reportRef}
              free
            />
          </div>


        </div>


        <div className="print-report min-w-0 p-4 sm:p-8" ref={reportRef}>
          <h2 className="mb-4 hidden text-xl font-semibold print:block">Interview report</h2>
          <p className="mb-4 hidden print:block">Practice assessment for interview preparation.</p>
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
                {report.questions?.map((item, index) => {
                  const timedOut = item.outcome === "timed-out" || (!item.outcome && item.userAnswer === "No answer provided. Time over.");
                  const state = item.outcome === "skipped" ? "Skipped"
                    : timedOut ? "Timed out" : item.outcome === "evaluation-pending" ? "Evaluation pending"
                    : item.outcome === "evaluated" || item.userAnswer ? "Evaluated" : "Unanswered";
                  const evaluated = state === "Evaluated";
                  const rawAnswer = timedOut ? "" : item.userAnswer ?? "";
                  const marker = item.code ? -1 : rawAnswer.indexOf("--- Code ---\n");
                  const answer = marker < 0 ? rawAnswer : rawAnswer.slice(0, marker).trimEnd();
                  const submittedCode = item.code ?? (marker < 0 ? null : { source: rawAnswer.slice(marker + "--- Code ---\n".length) });
                  return <details key={index} className="surface-panel interview-question-report">
                    <summary className="cursor-pointer p-4 font-semibold sm:p-6">
                      <span className="text-sm text-[var(--fai-muted)]">Question {index + 1} ? {state}{evaluated ? " ? " + (item.feedback?.score ?? 0) + "/100" : ""}</span>
                      <span className="mt-1 block whitespace-pre-wrap break-words">{item.question}</span>
                    </summary>
                    <div className="min-w-0 space-y-4 border-t border-[var(--fai-line)] p-4 sm:p-6">
                      <section><h4 className="font-semibold">Original answer</h4>
                        {answer && <p className="whitespace-pre-wrap break-words">{answer}</p>}
                        {submittedCode && <><CodeBlock source={submittedCode.source} language={submittedCode.language} /><p className="text-xs">Feedback is a static code review.</p></>}
                        {!answer && !submittedCode && <p>No answer submitted.</p>}
                      </section>
                      {evaluated && <QuestionFeedback feedback={item.feedback} language={item.code?.language} />}
                    </div>
                  </details>
                })}
              </div>
          </div>

        </div>

      </div>
    </div>
  )
}

export default Step3report
