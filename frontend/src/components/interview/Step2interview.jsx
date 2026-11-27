import { useEffect, useEffectEvent, useRef } from 'react'
import { useState } from 'react'
import maleVideo from "../../assets/male-ai.mp4"
import femaleVideo from "../../assets/female-ai.mp4"
import { AnimatePresence, motion } from "motion/react"
import { FiArrowRight, FiCamera, FiCameraOff, FiClock, FiCode, FiMessageSquare, FiMic, FiMicOff } from 'react-icons/fi'
import CodeEditor from './CodeEditor'
import Timer from './Timer'
import { submitAnswer } from '../../apis/interview.api'
import { useNavigate } from 'react-router-dom'
function Step2interview({ interviewData, user }) {
const navigate = useNavigate()
  // ── State ──
  const [question, setQuestion] = useState(interviewData.question);
  const [currentIndex, setCurrentIndex] = useState(interviewData.currentQuestion || 0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [nextResult, setNextResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(interviewData.question.timer || 60);
  const [timerActive, setTimerActive] = useState(true); // paused once the answer is submitted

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
      if (error === "not-allowed" || error === "audio-capture") {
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

  const handleSubmitCode= (code) => {
   setAnswer((prev)=>{
    const separator = prev.trim() ? "\n\n--- Code ---\n" : "--- Code ---\n";
    return prev + separator + code
   });
   setCodeOpen(false)
    
  }

  useEffect(()=>{
    if (timeLeft <= 0 || !timerActive) return;
    const t = setTimeout(() => setTimeLeft((remaining) => remaining - 1), 1000);
    return () => clearTimeout(t);

  },[timeLeft , timerActive])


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
    if (!selectedVoice || !question.question) return;
    let cancelSpeech;
    const start = setTimeout(() => {
      cancelSpeech = readQuestion(selectedVoice, question.question);
    }, 400);
    return () => {
      clearTimeout(start);
      cancelSpeech?.();
    };
  }, [selectedVoice, question.question]);



  const submit = async () => {
    const text = answer.trim() || (timeLeft === 0 ? "No answer provided. Time over." : "");
    if (!text || submitting.current || nextResult) return;
    submitting.current = true;
    setTimerActive(false);
    stopMic();
    setLoading(true);
    setSubmitError("");
    try {
      const result = await submitAnswer({
        interviewId: interviewData.interviewId, answer: text, questionIndex: currentIndex,
      });
      setFeedback(result.feedback);
      setNextResult(result);
    } catch (error) {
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

  const advance = () => {
    if (nextResult.completed) {
      navigate(`/interview/${interviewData.interviewId}/report`);
      return;
    }
    setQuestion(nextResult.question);
    setCurrentIndex(nextResult.currentQuestion);
    setTimeLeft(nextResult.question.timer || 60);
    setTimerActive(true);
    setAnswer("");
    setFeedback(null);
    setNextResult(null);
    setIsAIPlaying(false);
    setSubtitle("");
  };

  


  return (
    <div className="min-h-dvh bg-[var(--fai-canvas)] p-3 sm:p-5">


      {codeOpen && <CodeEditor onClose={()=>setCodeOpen(false)} onSubmitCode={handleSubmitCode} />}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className='mx-auto w-full max-w-5xl bg-[#0E1016] border border-white/10 rounded-2xl sm:rounded-[24px] overflow-hidden shadow-[0_0_60px_rgba(255,255,255,.03)] grid lg:grid-cols-[minmax(0,36%)_minmax(0,64%)]'>
        {/* left */}

        <div className='flex flex-col border-b lg:border-b-0 lg:border-r border-white/8 p-4 sm:p-5 gap-3'>

          {/* Ai Video */}
          <div className='relative rounded-xl overflow-hidden bg-black aspect-video'>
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
                <div className='flex gap-0.5 items-end h-3'>
                  {[1, 2, 3].map(i => (
                    <motion.div
                      key={i}
                      className="w-0.5 bg-white rounded-full"
                      animate={{ height: ["4px", "12px", "4px"] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
                <span className='text-[10px] text-white/80'>AI Speaking</span>
              </div>
            )}
          </div>

          <div className='min-h-[52px] flex items-center'>
            <AnimatePresence>
              {subtitle &&
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className='w-full rounded-xl bg-white/5 border border-white/8 px-3 py-2'>
                  <p className="text-xs text-white/65 leading-relaxed text-center">{subtitle}</p>

                </motion.div>}

             
            </AnimatePresence>

            
          </div>


          <div className='relative rounded-xl overflow-hidden bg-[#17181E] border border-white/8 aspect-video flex items-center justify-center'>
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
                <span className="text-[10px] text-white/70">You</span>
                </div>
              </>
              :
              <div className='flex flex-col items-center gap-2'>
                <div className='w-14 h-14 rounded-full bg-white/10 border border-white/15 flex items-center justify-center'>
                <span className='text-2xl font-bold text-white'>{user?.name?.charAt(0).toUpperCase()}</span>
                </div>
                <span className='text-xs text-white/60'>{user?.name?.split(" ")[0]}</span>
                </div>}     
          </div>


          <div className='flex flex-col items-center gap-1.5 pt-1'>
            <div className='flex items-center justify-center gap-3'>
              <motion.button
              type="button"
              aria-label="Microphone"
              aria-pressed={micOn}
              onClick={toggleMic} 
              whileHover={{ scale: 1.08 }} 
              whileTap={{ scale: 0.93 }}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
                  showMicon ? "bg-white/10 border-white/15 text-white" : "bg-red-500/20 border-red-500/30 text-red-400"
                }`}>
                  {showMicon ? <FiMic size={15}/> : <FiMicOff size={15}/>}

              </motion.button>

              <motion.button 
              type="button"
              aria-label="Camera"
              aria-pressed={cameraOn}
              whileHover={{ scale: 1.08 }} 
              whileTap={{ scale: 0.93 }}
              onClick={toggleCamera}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
                  cameraOn ? "bg-white/10 border-white/15 text-white" : "bg-white/5 border-white/10 text-white/45 hover:text-white/70"
                }`}>
                  {cameraOn ? <FiCamera size={15}/> : <FiCameraOff size={15}/>}
                

              </motion.button>

              <motion.button 
              type="button"
              aria-label="Open code editor"
              whileHover={{ scale: 1.08 }} 
              whileTap={{ scale: 0.93 }}
              onClick={()=>setCodeOpen(true)}
              className="w-10 h-10 rounded-xl flex items-center justify-center border bg-white/5 border-white/10 text-white/45 hover:text-white/70 hover:border-white/20 transition-all">

                <FiCode size={15}/>
                
              </motion.button>


            </div>

            <div className='min-h-[14px] flex items-center justify-center'>
              {micOn && isAIPlaying && (
                <span className="text-[10px] text-red-400/80">Mic paused — AI is speaking</span>)}
            </div>

            <span className="text-[10px] text-white/35 text-center">
              Coding question? Use <FiCode size={9} className="inline -mt-0.5" /> to write &amp; add code
            </span>

          </div>

        </div>
        {/* right */}

        <div className='flex flex-col p-4 sm:p-6'>


          <div className='flex items-start justify-between mb-4'>

            <div> 
              <h2 className='text-base sm:text-lg font-semibold text-white'>
                AI Interview
              </h2>
              <div className='flex items-center gap-2 text-zinc-500 text-xs mt-0.5'>
                <FiClock size={11}/>
                <span>{question.difficulty}</span>

              </div>
            </div>

            <div className='flex flex-col items-end gap-1.5 min-w-[110px]'>
              <Timer timeLeft={timeLeft} totalTime={question.timer || 60}/>

            </div>
          </div>


          <motion.div 
          initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          className='relative overflow-hidden rounded-xl bg-[#17181E] border border-white/8 p-4 sm:p-5 mb-4'>
            <div className='absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent pointer-events-none'/>
            <div className='relative flex items-center gap-2.5 mb-3'>
              <div className='w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center shrink-0'>
                <FiMessageSquare size={14}/>
              </div>
              <p className='text-xs text-zinc-500'>Question {currentIndex + 1}</p>
            </div>
            <p className='relative text-white text-sm sm:text-base leading-7'>
              {question.question}</p>

          </motion.div>

          <div className='mb-3'>
            <div className='flex justify-between text-[10px] text-white/35 mb-1'>
            <span>Progress</span>
            <span>{currentIndex+1}/{interviewData.totalQuestions}</span>
            </div>
            <div className='w-full h-1 rounded-full bg-white/10 overflow-hidden'>
            <div className='h-full bg-white rounded-full transition-all duration-500' style={{width: `${progress}%`}} /></div>
          </div>

          <div className='flex-1 flex flex-col min-h-0'>
            <label className='text-xs font-medium text-zinc-400 mb-1.5'>Your Answer</label>
            <textarea
            onChange={(e)=>setAnswer(e.target.value)}
            value={answer}
            rows={5}
            onKeyDown={(e) => { if (e.ctrlKey && e.key === "Enter") { e.preventDefault(); submit(); } }}
            placeholder='Write your answer here… or speak if mic is on'
             className='flex-1 w-full rounded-xl bg-[#17181E] border border-white/8 p-4 text-sm text-white outline-none resize-none focus:border-white/25 transition placeholder-white/20'/>
          </div>

          <div className='mt-3 min-h-[0px]'>
            <AnimatePresence>
              {feedback && (
                <motion.div 
                initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 ,y:6}}
                className='rounded-xl border border-green-500/20 bg-green-500/5 p-4 max-h-40 overflow-y-auto'>
                  <p className='text-xs uppercase tracking-widest text-green-400 mb-2'>AI Feedback</p>
                  <p className='text-sm text-zinc-300 leading-6'>{feedback.feedback}</p>

                </motion.div>)}
            </AnimatePresence>
          </div>


          {mediaError && <p role="status" className="mt-3 text-sm text-amber-200">{mediaError}</p>}
          {submitError && <p role="alert" className="mt-3 text-sm text-red-300">{submitError}</p>}
          <div className='flex items-center justify-between mt-4 pt-3 border-t border-white/8'>
          <span className='text-xs text-zinc-400 hidden sm:block'>
            Press{" "}
            <span className='mx-1 rounded bg-white/10 px-1.5 py-0.5 text-white text-[10px]'>
             Ctrl+Enter
            </span>to Submit
          </span>

          <motion.button 
          whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={nextResult ? advance : submit}
              disabled={loading || (!nextResult && !answer.trim() && timeLeft > 0)}
              className='ml-auto h-10 min-w-[150px] justify-center px-5 rounded-xl bg-white text-black text-sm font-semibold flex items-center gap-2 disabled:opacity-40 transition'

              
              >
                 {loading ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                  Submitting…
                </>
              ) : (
                <>{nextResult ? (nextResult.completed ? "View Report" : "Next Question") : "Submit Answer"} <FiArrowRight size={15} /></>
              )}

          </motion.button>
          
          </div>


        </div>


      </motion.div>



    </div>
  )
}

export default Step2interview
