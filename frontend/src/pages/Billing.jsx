import ToolHeader from '../components/ToolHeader'
import { useState } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'
import { GiTwoCoins } from 'react-icons/gi'
import PricingCard from '../components/PricingCard'
import api from '../utils/axios'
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
        price: "199",
        coins: 300,
        button: "Buy Now",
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
    const [showMenu, setShowMenu] = useState(false)
    const [paymentMessage, setPaymentMessage] = useState('')
    const [recovering, setRecovering] = useState(false)
    const [checkingOut, setCheckingOut] = useState(false)

    const navigate = useNavigate()
    const updateBalance = ({ interviewCoin }) => {
        setUser((previous) => ({ ...previous, interviewCoin }))
    }

    const recoverPayment = async () => {
        setRecovering(true)
        setPaymentMessage('')
        try {
            const { data } = await api.post("/api/billing/recover")
            updateBalance(data)
            setPaymentMessage(data.credited ? 'Payment recovered and coins added.' : 'Payment already credited.')
        } catch (error) {
            setPaymentMessage(error.response?.data?.message ?? 'Could not recover the payment. Try again.')
        } finally {
            setRecovering(false)
        }
    }

    const handlePayment = async (plan) => {
        if (plan.disabled || checkingOut || recovering) return
        const key = import.meta.env.VITE_RAZORPAY_KEY_ID
        if (!key || typeof window.Razorpay !== 'function') {
            setPaymentMessage('Checkout is unavailable. Refresh the page and try again.')
            return
        }
        setCheckingOut(true)
        setPaymentMessage('')
        let verifying = false
        try {
            const result = await api.post("/api/billing/create",
                { planId: plan.title.toLowerCase() })

            const options = {
                key,
                amount: result.data.order.amount,
                currency: result.data.order.currency,
                name: "FresherAI",
                description: `${plan.title} - ${plan.coins} Interview Coins`,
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
            <ToolHeader title="Coins & billing">
                <div className="relative">

                    <button type="button" onClick={() => setShowMenu(!showMenu)} aria-expanded={showMenu} aria-label="Coin costs"
                        className="relative z-40 flex size-11 items-center justify-center rounded-xl border border-[var(--fai-line)] text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]">
                        {showMenu ? <FiX size={16} /> : <FiMenu size={16} />}


                    </button>

                    {showMenu && (
                        <>
                            <div onClick={() => setShowMenu(false)} className='fixed inset-0 z-30 bg-black/20 lg:hidden' />

                            <div className='absolute right-1 top-11 z-40 w-[240px] max-w-[calc(100vw-24px)] rounded-xl overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 p-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.25)]'>
                                <div className='absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none' />

                                <div className='relative flex items-center gap-2 border-b border-white/10 pb-3'>

                                    <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/15 border border-yellow-400/20'>
                                        <GiTwoCoins className='text-yellow-400 text-sm' />
                                    </div>

                                    <div>
                                        <p className="text-xs text-white/40">
                                            Available Coins
                                        </p>
                                        <h3 className='text-xl font-extrabold text-white'>{user?.interviewCoin}</h3>
                                    </div>

                                </div>

                                <div className='relative mt-3.5 space-y-1.5'>
                                    {[
                                        { title: "PDF export", coin: "-10" },
                                        { title: "Resume Scorer", coin: "-10" },
                                        { title: "AI Job Match", coin: "-10" },
                                        { title: "AI STAR Coach", coin: "-10" },
                                        { title: "Roadmap Generator", coin: "-20" },
                                        { title: "AI Interview", coin: "-50" },
                                    ].map((item) => (
                                        <div key={item.title} className='flex items-center justify-between rounded-lg bg-white/5 border border-white/8 px-2.5 py-1.5'>
                                            <span className="text-xs text-white/70">
                                                {item.title}
                                            </span>
                                            <span className="text-xs font-bold text-red-400">
                                                {item.coin}
                                            </span>

                                        </div>
                                    ))}

                                </div>

                                <div className='relative mt-3.5 rounded-lg border border-violet-400/20 bg-violet-500/10 p-2.5'>
                                    <p className="text-xs leading-4 text-violet-300">
                                        Every AI feature uses Interview Coins.
                                        Buy more coins anytime to continue using
                                        Resume Builder, Resume Scorer,
                                        AI Interview and Roadmap Generator.
                                    </p>

                                </div>
                            </div>

                        </>
                    )}

                </div>

            </ToolHeader>

            <div className='mx-auto max-w-4xl px-4 py-7 sm:px-7 sm:py-10'>

                <div className='text-center'>
                    <h1 className="text-[clamp(1.85rem,3.3vw,2.65rem)] font-extrabold text-[var(--fai-ink)]">
                        Interview Coins
                    </h1>
                    <p className="mt-2 text-sm text-[var(--fai-muted)]">
                        Use coins for resume tools, interviews, learning roadmaps, job matching, and answer coaching.
                    </p>
                </div>

                <div className="mt-6 text-center">
                    <button type="button" onClick={recoverPayment} disabled={recovering || checkingOut}
                        className="min-h-11 rounded-xl border border-[var(--fai-line)] bg-[var(--fai-surface)] px-4 py-2 text-sm font-bold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)] disabled:opacity-50">
                        {recovering ? 'Checking payment…' : 'Recover payment'}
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
            </div>

        </div>
    )
}

export default Billing
