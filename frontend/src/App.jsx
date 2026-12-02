import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import { waitForSession } from './apis/user.api'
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

function Loading({ message = `Loading ${brandName}…` }) {
  return <main className="grid min-h-dvh place-items-center bg-[var(--fai-canvas)] text-[var(--fai-ink)]">
    <p role="status" className="status-chip bg-[var(--fai-surface)] px-5 py-3 font-semibold">
      {message}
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
  const [attempt, setAttempt] = useState(0)
  const sessionRequest = useRef(null)
  const dispatch = useDispatch()
  const userId = user?.userId ?? user?._id


  useEffect(() => {
    const controller = new AbortController()
    sessionRequest.current = controller
    waitForSession(controller.signal).then(data => {
      if (!controller.signal.aborted) setUser(data?.user ?? null)
    }).catch(() => {
      if (!controller.signal.aborted) setSessionFailed(true)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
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

  function finishSignIn(signedInUser) {
    sessionRequest.current?.abort()
    setUser(signedInUser)
    setSessionFailed(false)
    setLoading(false)
  }

  if (loading && pathname !== '/') return <Loading message="Opening your workspace…" />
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
      user ? <Navigate to="/dashboard" replace/> : <Home onSignIn={finishSignIn} />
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
