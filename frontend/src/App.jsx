import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { Link, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import { getCurrentUser } from './apis/user.api'
import { useDispatch } from 'react-redux'
import { loadResume, setResume } from './redux/resumeSlice'
import { brandName } from './utils/brand'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Scorer = lazy(() => import('./pages/Scorer'))
const ResumeBuilder = lazy(() => import('./pages/ResumeBuilder'))
const InterviewStart = lazy(() => import('./pages/InterviewStart'))
const InterviewPage = lazy(() => import('./pages/InterviewPage'))
const InterviewReport = lazy(() => import('./pages/InterviewReport'))
const Roadmap = lazy(() => import('./pages/Roadmap'))
const Billing = lazy(() => import('./pages/Billing'))
const CareerCoach = lazy(() => import('./pages/CareerCoach'))

function Loading({ waitingForServer = false }) {
  return <main className="grid min-h-dvh place-items-center bg-[var(--fai-canvas)] text-[var(--fai-ink)]">
    <p role="status" className="status-chip bg-[var(--fai-surface)] px-5 py-3 font-semibold">
      {waitingForServer ? 'The server is starting. This can take about a minute.' : `Loading ${brandName}…`}
    </p>
  </main>
}

function ResetPageScroll() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  const { pathname } = useLocation()
  const [user,setUser]= useState(null)
  const [loading , setLoading] = useState(true)
  const [sessionFailed, setSessionFailed] = useState(false)
  const [waitingForServer, setWaitingForServer] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const dispatch = useDispatch()
  const userId = user?.userId ?? user?._id


  useEffect(() => {
    const controller = new AbortController()
    const retryUntil = Date.now() + (import.meta.env.PROD ? 90_000 : 0)
    let retryTimer

    async function loadSession() {
      try {
        const data = await getCurrentUser({ signal: controller.signal })
        if (controller.signal.aborted) return
        setUser(data?.user ?? null)
      } catch (error) {
        if (controller.signal.aborted) return
        const status = error.response?.status
        if ((!status || status >= 500) && Date.now() + 3000 < retryUntil) {
          setWaitingForServer(true)
          retryTimer = window.setTimeout(loadSession, 3000)
          return
        }
        setSessionFailed(true)
      }
      setWaitingForServer(false)
      setLoading(false)
    }

    loadSession()
    return () => {
      controller.abort()
      window.clearTimeout(retryTimer)
    }
  }, [attempt])

  useEffect(() => {
    dispatch(setResume(null))
    if (!userId) return

    const request = dispatch(loadResume())
    return () => { request.abort() }
  }, [dispatch, userId])


  function retrySession() {
    setSessionFailed(false)
    setLoading(true)
    setAttempt(value => value + 1)
  }

  if (loading && (!waitingForServer || pathname !== '/')) return <Loading waitingForServer={waitingForServer} />
  if (sessionFailed && pathname !== '/') return <main className="grid min-h-dvh place-items-center bg-[var(--fai-canvas)] p-4 text-[var(--fai-ink)]">
    <div role="alert" className="surface-panel w-full max-w-md p-6">
      <h1 className="text-lg font-semibold">{brandName} could not reach the server.</h1>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button type="button" className="min-h-11 font-semibold text-[var(--fai-accent)]" onClick={retrySession}>Try again</button>
        <Link to="/" className="underline">Back to home</Link>
      </div>
    </div>
  </main>

  return (
   <Suspense fallback={<Loading />}>

   <ResetPageScroll />
   <Routes>
    <Route path='/' element={
      user ? <Navigate to="/dashboard" replace/> : <Home
        setUser={setUser}
        sessionPending={waitingForServer}
        retrySession={sessionFailed ? retrySession : undefined}
      />
      }/>

    <Route path='/dashboard' element={
      user ? <Dashboard user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/scorer' element={
      user ? <Scorer setUser={setUser}/>
      : <Navigate to="/" replace/> }/>

      <Route path='/resume' element={
      user ? <ResumeBuilder key={userId} userId={userId} setUser={setUser}/>
      : <Navigate to="/" replace/> }/>

      <Route path='/interview' element={
      user ? <InterviewStart user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/interview/:id' element={
      user ? <InterviewPage user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/interview/:id/report' element={
      user ? <InterviewReport user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/roadmap' element={
      user ? <Roadmap user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path='/billing' element={
      user ? <Billing user={user} setUser={setUser}/> 
      : <Navigate to="/" replace/> }/>

      <Route path="/settings" element={<Navigate to={user ? '/dashboard' : '/'} replace />} />

      <Route path="/job-match" element={
        user ? <CareerCoach key="job-match" mode="job-match" user={user} setUser={setUser} /> : <Navigate to="/" replace />
      } />
      <Route path="/star-coach" element={
        user ? <CareerCoach key="star-coach" mode="star-coach" user={user} setUser={setUser} /> : <Navigate to="/" replace />
      } />

      <Route path="*" element={<main className="grid min-h-dvh place-items-center bg-[var(--fai-canvas)] p-4 text-[var(--fai-ink)]">
        <div className="surface-panel p-6 text-center"><h1 className="text-lg font-semibold">Page not found</h1><Link to="/" className="mt-3 inline-block font-semibold text-[var(--fai-accent)] underline">Go to {brandName}</Link></div>
      </main>} />

   </Routes>
   </Suspense>
  )
}

export default App
