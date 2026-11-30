import { useEffect, useEffectEvent, useRef } from 'react'
import { useState } from 'react'
import maleVideo from "../../assets/male-ai.mp4"
import femaleVideo from "../../assets/female-ai.mp4"
import { AnimatePresence, motion } from "motion/react"
import { FiArrowRight, FiCamera, FiCameraOff, FiClock, FiCode, FiMic, FiMicOff } from 'react-icons/fi'
import CodeEditor from './CodeEditor'
import Timer from './Timer'
import QuestionFeedback from './QuestionFeedback'
import { submitAnswer } from '../../apis/interview.api'
import { useNavigate } from 'react-router-dom'
function readDraft(key) {
  try { return JSON.parse(sessionStorage.getItem(key)) ?? {}; } catch { return {}; }
}

function Step2interview({ interviewData, user, onNext }) {
const navigate = useNavigate()
  // ── State ──
  const { question, interviewId, currentQuestion: currentIndex } = interviewData;
  const draftKey = "prepOk.interview." + interviewId + "." + currentIndex;
  const [draft] = useState(() => readDraft(draftKey));
  const pending = question.outcome === "evaluation-pending";
  const [answer, setAnswer] = useState(pending ? question.userAnswer : draft.answer ?? "");
  const [code, setCode] = useState(pending ? question.code : draft.code);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [retrySkip, setRetrySkip] = useState(false);
  const [nextResult, setNextResult] = useState(null);
  const [deadline] = useState(() => Date.now() + (Date.parse(question.deadlineAt) - interviewData.serverTime));
  const [timeLeft, setTimeLeft] = useState(() => Number.isFinite(deadline) ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : 0);
  const [timerActive, setTimerActive] = useState(!pending);
  // UI toggles
  const [micOn, setMicOn] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);

  // Speech
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [voiceGender, setVoiceGender] = useState("female");

  // Refs
  const aiVideoRef = useRef(null);
  const userVideoRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);
  const cameraRequest = useRef(null);
  const introSpoken = useRef(false);
  const submitting = useRef(false);


  const videoSource = voiceGender === "female" ? femaleVideo : maleVideo
  const progress = ((currentIndex + 1)/(interviewData.totalQuestions))*100
  const showMicon = micOn && !isAIPlaying

  // Speech recognition

  useEffect(()=>{
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    const rec = new Recognition();
     rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e)=>{
      const t = e.results[e.results.length - 1][0].transcript;
      setAnswer((prev)=>prev + " "+ t)
    }
    recognitionRef.current = rec
    rec.onerror = ({ error }) => {
      if (["not-allowed", "service-not-allowed", "audio-capture", "network", "language-not-supported"].includes(error)) {
        setMicOn(false);
        setMediaError("Microphone access is unavailable. You can type your answer.");
      }
    };
    return () => { rec.abort(); recognitionRef.current = null; };
  },[])


  const startMic = ()=>{
    try { recognitionRef.current?.start(); } catch { /* Recognition can already be active. */ }
  }
  const stopMic = ()=>{
    recognitionRef.current?.stop()
  }

  const toggleMic = ()=>{
    if (!recognitionRef.current) {
      setMediaError("Voice input is unavailable in this browser. You can type your answer.");
      return;
    }
    setMediaError("");
    if(micOn){
      stopMic()
    }else if (!isAIPlaying && timerActive){
      startMic()
    }
    setMicOn(!micOn)
  }

  const toggleCamera =async ()=>{
    if(cameraOn){
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraOn(false);

      return;
    }
    if (cameraRequest.current) return;
    const request = {};
    cameraRequest.current = request;
    setMediaError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (cameraRequest.current !== request) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setCameraOn(true);
    } catch {
      if (cameraRequest.current === request) {
        setMediaError("Camera access is unavailable. You can continue without video.");
      }
    } finally {
      if (cameraRequest.current === request) cameraRequest.current = null;
    }
  }

  useEffect(() => {
    if (cameraOn && userVideoRef.current) userVideoRef.current.srcObject = streamRef.current;
  }, [cameraOn]);

  useEffect(() => {
    return () => {
      cameraRequest.current = null;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function handleSubmitCode(entry) {
    setCode(entry);
    setCodeOpen(false);
  }

  useEffect(() => {
    if (nextResult || pending) return;
    try { sessionStorage.setItem(draftKey, JSON.stringify({ answer, code })); } catch { /* Draft storage may be restricted. */ }
  }, [answer, code, draftKey, nextResult, pending]);

  useEffect(() => {
    if (!timerActive || timeLeft <= 0) return;
    const tick = setInterval(() => {
      setTimeLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 200);
    return () => clearInterval(tick);
  }, [deadline, timeLeft, timerActive]);
  useEffect(()=>{
    if (!window.speechSynthesis) return;
    const load = ()=>{
      const voices = window.speechSynthesis.getVoices()
      if(!voices.length)return;
      const female = voices.find(v => /zira|samantha|female/i.test(v.name));
      const male   = voices.find(v => /david|mark|male/i.test(v.name));
      if (female)      { setSelectedVoice(female); setVoiceGender("female"); }
      else if (male)   { setSelectedVoice(male);   setVoiceGender("male"); }
      else             { setSelectedVoice(voices[0]); setVoiceGender("female"); }
    }
    load()
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };

  },[])

  const resumeMicAfterSpeech = useEffectEvent(() => {
    if (micOn && timerActive) startMic();
  });

  const readQuestion = useEffectEvent((voice, prompt) => {
    const firstName = user?.name?.trim().split(" ")[0];
    const introduction = firstName ? `Welcome, ${firstName}. ` : "Welcome. ";
    const text = introSpoken.current ? prompt : introduction + prompt;
    introSpoken.current = true;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.rate = 0.92;
    utterance.onstart = () => {
      setSubtitle(text);
      setIsAIPlaying(true);
      stopMic();
      aiVideoRef.current?.play().catch(() => {});
    };
    const finish = () => {
      aiVideoRef.current?.pause();
      setIsAIPlaying(false);
      setSubtitle("");
      resumeMicAfterSpeech();
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
    return () => {
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;
      window.speechSynthesis.cancel();
      aiVideoRef.current?.pause();
    };
  });

  useEffect(() => {
    if (!selectedVoice || !question.question || pending || !timerActive) return;
    let cancelSpeech;
    const start = setTimeout(() => {
      cancelSpeech = readQuestion(selectedVoice, question.question);
    }, 400);
    return () => {
      clearTimeout(start);
      cancelSpeech?.();
    };
  }, [selectedVoice, question.question, pending, timerActive]);



  const submit = async (skip = false) => {
    if (submitting.current || nextResult || (!skip && !pending && !answer.trim() && !code && timeLeft > 0)) return;
    submitting.current = true;
    setTimerActive(false);
    setCodeOpen(false);
    stopMic();
    setLoading(true);
    setSubmitError("");
    try {
      const result = await submitAnswer({ interviewId, answer, code, skip, questionIndex: currentIndex });
      setFeedback(result.outcome === "evaluated" ? result.feedback : null);
      setNextResult(result);
      try {
        sessionStorage.removeItem(draftKey);
        sessionStorage.removeItem(draftKey + ".code");
      } catch { /* Storage may be restricted. */ }
    } catch (error) {
      setRetrySkip(skip);
      setSubmitError(error.response?.data?.message ?? "Your answer could not be submitted. Try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const submitOnTimeout = useEffectEvent(() => { void submit(); });
  useEffect(() => {
    if (timeLeft !== 0 || !timerActive) return;
    const timeout = setTimeout(() => submitOnTimeout(), 0);
    return () => clearTimeout(timeout);
  }, [timeLeft, timerActive]);

  function advance() {
    if (nextResult.completed) navigate("/interview/" + interviewId + "/report");
    else onNext();
  }
  return (
    <div className="min-h-dvh bg-[var(--fai-canvas)] p-3 sm:p-5">


      {codeOpen && <CodeEditor onClose={()=>setCodeOpen(false)} onSubmitCode={handleSubmitCode}
        initialCode={code} storageKey={draftKey + ".code"} />}

      <div
        className='mx-auto w-full max-w-6xl interview-studio overflow-hidden grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]'>
        {/* left */}

        <div className='flex flex-col border-t lg:border-t-0 lg:border-r border-[var(--fai-line)] p-4 sm:p-5 gap-3'>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" aria-label="Microphone" aria-pressed={micOn} onClick={toggleMic}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--fai-field-border)] px-3 text-sm text-[var(--fai-ink)] hover:bg-[var(--fai-field)] aria-pressed:bg-[var(--fai-accent-soft)]">
              {showMicon ? <FiMic aria-hidden /> : <FiMicOff aria-hidden />} Microphone
            </button>
            <button type="button" aria-label="Camera" aria-pressed={cameraOn} onClick={toggleCamera}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--fai-field-border)] px-3 text-sm text-[var(--fai-ink)] hover:bg-[var(--fai-field)] aria-pressed:bg-[var(--fai-accent-soft)]">
              {cameraOn ? <FiCamera aria-hidden /> : <FiCameraOff aria-hidden />} Camera
            </button>
          </div>
          {micOn && isAIPlaying && <p className="text-xs text-[var(--fai-warning)]">Microphone paused while the interviewer speaks.</p>}
          {mediaError && <p role="status" className="text-sm text-[var(--fai-warning)]">{mediaError}</p>}

          {/* Ai Video */}
          <div className='relative rounded-2xl overflow-hidden bg-black aspect-video'>
            <video
              src={videoSource}
              ref={aiVideoRef}
              muted
              playsInline
              preload="auto"
              loop
              className="w-full h-full object-cover"
            />
            {isAIPlaying && (
              <div className='absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-full px-2.5 py-1'>
                <span className='size-2 rounded-full bg-[var(--fai-accent)]' aria-hidden />
                <span className='text-xs text-white'>Interviewer speaking</span>
              </div>
            )}
          </div>

          <AnimatePresence>
            {subtitle && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className='rounded-lg border border-[var(--fai-line)] px-3 py-2 text-center text-xs text-[var(--fai-muted)]'>
                {subtitle}
              </motion.p>
            )}
          </AnimatePresence>


          <div className='relative rounded-2xl overflow-hidden field-surface border border-[var(--fai-line)] aspect-video flex items-center justify-center'>
            {cameraOn ?
              <>
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className='absolute top-2 left-2 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5'>
                <span className="text-xs text-white">You</span>
                </div>
              </>
              :
              <div className='flex flex-col items-center gap-2'>
                <div className='size-12 rounded-full bg-[var(--fai-surface)] border border-[var(--fai-line)] flex items-center justify-center'>
                <span className='text-xl font-semibold text-[var(--fai-ink)]'>{user?.name?.charAt(0).toUpperCase()}</span>
                </div>
                <span className='text-xs text-[var(--fai-muted)]'>{user?.name?.split(" ")[0]}</span>
                </div>}     
          </div>


        </div>
        {/* right */}

        <div className='order-first flex min-w-0 flex-col p-4 sm:p-6 lg:order-none'>


          <div className='flex items-start justify-between mb-4'>

            <div> 
              <h2 className='text-lg sm:text-xl font-semibold text-[var(--fai-ink)]'>
                AI interview
              </h2>
              <div className='flex items-center gap-2 text-[var(--fai-muted)] text-xs mt-0.5'>
                <FiClock size={11}/>
                <span>{question.difficulty}</span>

              </div>
            </div>

            <div className='flex flex-col items-end gap-1.5 min-w-[110px]'>
              <Timer timeLeft={timeLeft} totalTime={question.timer || 60}/>

            </div>
          </div>


          <div className='rounded-xl field-surface border border-[var(--fai-line)] p-4 sm:p-5 mb-4'>
            <p className='mb-2 text-xs text-[var(--fai-muted)]'>Question {currentIndex + 1}</p>
            <p className='text-base font-semibold leading-7'>
              {question.question}</p>

          </div>

          <div className='mb-3'>
            <div className='flex justify-between text-xs text-[var(--fai-muted)] mb-1'>
            <span>Progress</span>
            <span>{currentIndex+1}/{interviewData.totalQuestions}</span>
            </div>
            <div className='w-full h-1 rounded-full bg-[var(--fai-line)] overflow-hidden'>
            <div className='h-full bg-[var(--fai-accent)] rounded-full' style={{width: `${progress}%`}} /></div>
          </div>

          <div className='flex-1 flex flex-col min-h-0'>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="interview-answer" className="text-sm font-medium text-[var(--fai-muted)]">Your answer</label>
              <button type="button" aria-haspopup="dialog" onClick={() => setCodeOpen(true)} disabled={pending || loading || timeLeft === 0 || Boolean(nextResult) || Boolean(submitError)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--fai-field-border)] px-3 text-sm text-[var(--fai-ink)] hover:bg-[var(--fai-field)] disabled:opacity-50">
                <FiCode aria-hidden /> Open code editor
              </button>
            </div>
            <textarea
            id="interview-answer"
            maxLength={20000}
            readOnly={pending || loading || timeLeft === 0 || Boolean(nextResult) || Boolean(submitError)}
            onChange={(e)=>setAnswer(e.target.value)}
            value={answer}
            rows={5}
            onKeyDown={(e) => { if (e.ctrlKey && e.key === "Enter") { e.preventDefault(); submit(retrySkip); } }}
            placeholder='Write your answer here… or speak if mic is on'
             className='flex-1 w-full rounded-xl field-surface border border-[var(--fai-field-border)] p-4 text-base resize-none focus:border-[var(--fai-accent)] transition-colors placeholder:text-[var(--fai-muted)]'/>
          </div>

          {code && <p className="mt-2 text-sm">Attached {code.language} code saved with this answer.</p>}
          {pending && !nextResult && <p role="status" className="mt-2 text-sm">Your answer was saved. Retry evaluation to continue.</p>}
          {nextResult?.outcome === 'skipped' && <p role="status">Question skipped.</p>}
          {nextResult?.outcome === 'timed-out' && <p role="status">Time expired before submission.</p>}
          <div className='mt-3 min-h-0'>
            <AnimatePresence>
              {feedback && (
                <motion.div 
                initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  exit={{ opacity: 0 }}
                className='feedback-note field-surface py-3 pr-4 max-h-72 overflow-y-auto'>
                  <p className='text-xs font-semibold text-[var(--fai-accent)] mb-2'>Coach feedback</p>
                  <QuestionFeedback feedback={feedback} language={code?.language} />

                </motion.div>)}
            </AnimatePresence>
          </div>


          {submitError && <p role="alert" className="mt-3 text-sm text-[var(--fai-danger)]">{submitError}</p>}
          <div className='flex flex-wrap gap-2 items-center justify-between mt-4 pt-3 border-t border-[var(--fai-line)]'>
          <span className='text-xs text-[var(--fai-muted)] hidden sm:block'>
            Press{" "}
            <kbd className='mx-1 rounded border border-[var(--fai-line)] px-1.5 py-0.5 text-xs'>
             Ctrl+Enter
            </kbd>to submit
          </span>

          {!nextResult && !pending && !submitError && timeLeft > 0 && <button type="button" disabled={loading}
            className="min-h-11 px-3 text-sm underline" onClick={() => submit(true)}>Skip</button>}
          <button type="button"
              onClick={nextResult ? advance : () => submit(retrySkip)}
              disabled={loading || (!nextResult && !pending && !retrySkip && !answer.trim() && !code && timeLeft > 0)}
              className='ml-auto min-h-11 min-w-[150px] justify-center px-5 rounded-xl bg-[var(--fai-action)] text-[var(--fai-on-action)] text-sm font-semibold flex items-center gap-2 disabled:opacity-50 transition-colors hover:bg-[var(--fai-action-hover)]'>
                 {loading ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Submitting…
                </>
              ) : (
                <>{nextResult ? (nextResult.completed ? "View report" : "Next question") : pending || submitError ? "Retry evaluation" : "Submit answer"} <FiArrowRight size={15} /></>
              )}

          </button>
          </div>


        </div>


      </div>



    </div>
  )
}

export default Step2interview
