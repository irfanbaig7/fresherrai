import { useState } from 'react'
import { FiDownload } from 'react-icons/fi'
import { useReactToPrint } from 'react-to-print'
import { spendCoins } from '../../apis/user.api'

function DownloadBtn({ docRef, setUser }) {
    const [preparing, setPreparing] = useState(false)
    const [error, setError] = useState('')

    const printPdf = useReactToPrint({
        contentRef: docRef,
        print: async (iframe) => {
            const printWindow = iframe.contentWindow
            if (typeof printWindow?.print !== 'function') {
                throw new Error('Printing is unavailable in this browser.')
            }
            printWindow.document.title = 'FresherAI'
            const { interviewCoin } = await spendCoins('download-pdf')
            setUser((current) => current && { ...current, interviewCoin })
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
                className="flex min-h-11 items-center gap-2 rounded-lg bg-[var(--fai-action)] px-3 py-2 text-sm font-bold text-[var(--fai-on-action)] disabled:opacity-60">
                <FiDownload aria-hidden="true" />
                {preparing ? 'Preparing PDF…' : 'Download PDF · 10 coins'}
            </button>
            {error && <p role="alert" className="mt-2 text-sm text-[var(--fai-ink)]">{error}</p>}
        </div>
    )
}

export default DownloadBtn
