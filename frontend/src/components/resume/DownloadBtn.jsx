import { useRef, useState } from 'react'
import { FiDownload } from 'react-icons/fi'
import { useReactToPrint } from 'react-to-print'
import { spendCoins } from '../../apis/user.api'
import { brandName } from '../../utils/brand'

function DownloadBtn({ docRef, setUser, free = false }) {
    const [preparing, setPreparing] = useState(false)
    const [error, setError] = useState('')
    const [printUnlocked, setPrintUnlocked] = useState(false)
    const printCharge = useRef(null)

    const printPdf = useReactToPrint({
        contentRef: docRef,
        print: async (iframe) => {
            const printWindow = iframe.contentWindow
            if (typeof printWindow?.print !== 'function') {
                throw new Error('Printing is unavailable in this browser.')
            }
            printWindow.document.title = brandName
            if (free) {
                printWindow.document.querySelectorAll('details').forEach(item => { item.open = true })
                printWindow.print()
                return
            }
            if (!printCharge.current) {
                printCharge.current = spendCoins('download-pdf').then(({ interviewCoin }) => {
                    setUser((current) => current && { ...current, interviewCoin })
                    setPrintUnlocked(true)
                }).catch((cause) => {
                    printCharge.current = null
                    throw cause
                })
            }
            await printCharge.current
            printWindow.print()
        },
        onAfterPrint: () => setPreparing(false),
        onPrintError: (_, cause) => {
            setPreparing(false)
            setError(cause.response?.data?.message || (cause.response ? 'PDF export failed.' : cause.message))
        },
    })

    function handleDownload() {
        if (!docRef.current) {
            setError('Wait for the preview to load, then try again.')
            return
        }
        setError('')
        setPreparing(true)
        printPdf()
    }

    return (
        <div>
            <button type="button" onClick={handleDownload} disabled={preparing}
                className="flex min-h-11 items-center gap-2 control-shape bg-[var(--fai-action)] px-3 py-2 text-sm font-semibold text-[var(--fai-on-action)] disabled:opacity-60">
                <FiDownload aria-hidden="true" />
                {preparing ? 'Preparing PDF…' : free ? 'Print or save PDF' : printUnlocked ? 'Open print dialog again' : 'Print or save PDF · 10 coins'}
            </button>
            {!free && !printUnlocked && <p className="mt-1 text-xs text-[var(--fai-muted)]">Opening the print dialog costs 10 coins. You can retry in this preview without an extra charge.</p>}
            {error && <p role="alert" className="mt-2 text-sm text-[var(--fai-ink)]">{error}</p>}
        </div>
    )
}

export default DownloadBtn
