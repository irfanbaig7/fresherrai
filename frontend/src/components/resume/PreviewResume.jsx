import { useEffect, useRef, useState } from 'react'
import { FiArrowLeft } from 'react-icons/fi'
import DownloadBtn from './DownloadBtn'
import ATSTemplate from './ATSTemplate'

const a4Width = 210 * 96 / 25.4

function PreviewResume({ data, onBack, setUser }) {
    const previewRef = useRef(null)
    const resumeRef = useRef(null)
    const [scale, setScale] = useState(1)

    useEffect(() => {
        const preview = previewRef.current
        const observer = new ResizeObserver(([entry]) => {
            setScale(Math.min(1, entry.contentRect.width / a4Width))
        })
        observer.observe(preview)
        return () => observer.disconnect()
    }, [])

    return (
        <div className='min-h-screen bg-[var(--fai-surface)] text-[var(--fai-ink)]'>
            {/* header */}
            <div className='sticky top-0 z-20 border-b border-[var(--fai-line)] bg-[var(--fai-surface)]'>
                <div className='mx-auto flex max-w-7xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5'>
                    <div>
                        <h2 className='text-base font-semibold sm:text-lg'>Resume Preview</h2>
                        <p className='mt-0.5 text-xs text-[var(--fai-muted)] sm:text-xs'>
                            Review your resume before downloading
                        </p>
                    </div>

                    <div className='flex flex-wrap items-start justify-between gap-2.5 lg:justify-end'>
                        <button type="button" onClick={onBack} className='flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--fai-line)] px-2.5 text-sm text-[var(--fai-muted)] hover:text-[var(--fai-ink)] sm:px-3'>
                            <FiArrowLeft size={15} />
                            <span>Back to edit</span>
                        </button>
                        <DownloadBtn docRef={resumeRef} setUser={setUser} />
                    </div>


                </div>
            </div>


            {/* Template */}
            <div className='bg-[var(--fai-canvas)] px-3 py-4 sm:px-6 sm:py-8'>
                <div ref={previewRef} className='mx-auto grid justify-items-center overflow-hidden'>
                    <div style={{ zoom: scale }}>
                        <div ref={resumeRef} className='rounded-md bg-white text-black [color-scheme:light] resume-paper'>
                            <ATSTemplate data={data}/>
                        </div>

                    </div>

                </div>

            </div>



        </div>
    )
}

export default PreviewResume
