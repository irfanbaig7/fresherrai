import ToolHeader from '../components/ToolHeader'
import { useState } from 'react'
import { GiTwoCoins } from 'react-icons/gi'
import PricingCard from '../components/PricingCard'
import api from '../utils/axios'
import { brandName } from '../utils/brand'
import { useNavigate } from 'react-router-dom'

const plan = [
    {
        title: "Free",
        price: "Free",
        coins: 150,
        button: "Claimed Coins",
        popular: false,
        disabled: true,
        features: [
            "150 Interview Coins",
            "Resume Builder",
            "Resume Scorer",
            "Roadmap Generator",
        ],
    },
    {
        title: "Starter",
        price: "Demo",
        coins: 300,
        button: "Open demo checkout",
        popular: true,
        disabled: false,
        features: [
            "300 Interview Coins",
            "Resume scoring and PDF exports",
            "Learning roadmaps and mock interviews",
        ],
    },
];
function Billing({ user, setUser }) {
    const [paymentMessage, setPaymentMessage] = useState('')
    const [recovering, setRecovering] = useState(false)
    const [recoveryCursor, setRecoveryCursor] = useState(null)
    const [checkingOut, setCheckingOut] = useState(false)

    const navigate = useNavigate()
    const updateBalance = ({ interviewCoin }) => {
        setUser((previous) => ({ ...previous, interviewCoin }))
    }

    const recoverPayment = async () => {
        if (recovering || checkingOut) return
        setRecovering(true)
        setPaymentMessage('')
        try {
            const { data } = await api.post("/api/billing/recover", recoveryCursor ? { cursor: recoveryCursor } : {})
            updateBalance(data)
            setRecoveryCursor(data.nextCursor ?? null)
            if (data.credited) setPaymentMessage('Payment recovered and coins added.')
            else if (data.found) setPaymentMessage('Payment already credited. Your balance is up to date.')
            else if (data.nextCursor) setPaymentMessage('No captured payment in this batch. You can check older orders.')
            else setPaymentMessage('No captured payment is waiting for coins. Your balance is up to date.')
        } catch (error) {
            setPaymentMessage(error.response?.data?.message ?? 'Could not recover the payment. Try again.')
        } finally {
            setRecovering(false)
        }
    }

    const handlePayment = async (plan) => {
        if (plan.disabled || checkingOut || recovering) return
        const key = import.meta.env.VITE_RAZORPAY_KEY_ID
        if (!key?.startsWith('rzp_test_') || typeof window.Razorpay !== 'function') {
            setPaymentMessage('Demo checkout is unavailable. Refresh the page and try again.')
            return
        }
        setCheckingOut(true)
        setRecoveryCursor(null)
        setPaymentMessage('')
        let verifying = false
        try {
            const result = await api.post("/api/billing/create",
                { planId: plan.title.toLowerCase() })

            const options = {
                key,
                amount: result.data.order.amount,
                currency: result.data.order.currency,
                name: `${brandName} Demo`,
                description: `${plan.coins} test coins · no real charge`,
                order_id: result.data.order.id,

                handler: async function (response) {
                    verifying = true
                    setPaymentMessage('Verifying payment…')
                    try {
                        const { data } = await api.post("/api/billing/verify", response)
                        updateBalance(data)
                        navigate("/dashboard")

                    } catch (error) {
                        setPaymentMessage(error.response?.data?.message ??
                            'Could not confirm the payment. Use Recover payment before trying a new purchase.')
                    } finally {
                        setCheckingOut(false)
                    }
                },
                modal: {
                    ondismiss: () => {
                        if (!verifying) {
                            setCheckingOut(false)
                            setPaymentMessage('Checkout closed. If you paid, use Recover payment to check.')
                        }
                    },
                },

                theme: {
                    color: "#000000",
                },

            }


            const razorpay = new window.Razorpay(options);
            razorpay.on('payment.failed', () => {
                setPaymentMessage('Payment did not go through. You can retry in checkout.')
            })
            razorpay.open()


        } catch (error) {
            setCheckingOut(false)
            setPaymentMessage(error.response?.data?.message ?? 'Could not open checkout. Try again.')
        }
    }
    return (
        <div className='fai-tool min-h-dvh'>
            <ToolHeader title="Coins & billing" />

            <main className="mx-auto max-w-4xl px-4 py-7 sm:px-7 sm:py-10">
                <div className="text-center">
                    <h1 className="text-[clamp(1.85rem,3.3vw,2.65rem)] font-extrabold">Interview Coins</h1>
                    <p className="mt-2 text-sm text-[var(--fai-muted)]">
                        Use coins for resume tools, interviews, learning roadmaps, job matching, and answer coaching.
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[var(--fai-accent)]">
                        Demo checkout uses Razorpay Test Mode. No real money is charged.
                    </p>
                    <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--fai-accent-soft)] px-3 py-2 text-sm font-extrabold text-[var(--fai-accent)]">
                        <GiTwoCoins aria-hidden /> {user?.interviewCoin ?? '—'} coins available
                    </p>
                </div>

                <details className="mt-6 rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-surface)] px-4">
                    <summary className="cursor-pointer py-3 text-sm font-extrabold text-[var(--fai-accent)] focus-visible:outline-2 focus-visible:outline-[var(--fai-accent)]">Coin costs</summary>
                    <dl className="grid gap-x-6 pb-3 text-sm sm:grid-cols-2">
                        {[
                            ['PDF export', 10],
                            ['Resume Analysis', 10],
                            ['AI Job Match', 10],
                            ['AI STAR Coach', 10],
                            ['Learning Roadmap', 20],
                            ['Mock interview', 50],
                        ].map(([label, cost]) => (
                            <div key={label} className="flex items-center justify-between gap-3 border-t border-[var(--fai-line)] py-2">
                                <dt>{label}</dt>
                                <dd className="shrink-0 font-bold">{cost} coins</dd>
                            </div>
                        ))}
                    </dl>
                </details>

                <div className="mt-6 text-center">
                    <button type="button" onClick={recoverPayment} disabled={recovering || checkingOut}
                        className="min-h-11 rounded-xl border border-[var(--fai-line)] bg-[var(--fai-surface)] px-4 py-2 text-sm font-bold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)] disabled:opacity-50">
                        {recovering ? 'Checking payment…' : recoveryCursor ? 'Check older payments' : 'Recover payment'}
                    </button>
                    {paymentMessage && <p role="status" className="mt-3 text-sm">{paymentMessage}</p>}
                </div>

                <div className='mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2'>
                    {plan.map((plan) => (
                        <PricingCard key={plan.title}
                            {...plan}
                            disabled={plan.disabled || checkingOut || recovering}
                            button={!plan.disabled && checkingOut ? 'Checkout in progress…' : plan.button}
                            onBuy={() => handlePayment(plan)} />
                    ))
                    }

                </div>
            </main>
        </div>
    )
}

export default Billing
