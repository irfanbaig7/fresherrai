import { FiCheck } from 'react-icons/fi'
import { GiTwoCoins } from 'react-icons/gi'

export default function PricingCard({ title, price, coins, button, features, popular, disabled, onBuy }) {
    return (
        <article className={`flex w-full min-w-0 flex-col rounded-2xl border p-5 shadow-sm sm:p-6 ${popular ? 'border-[#a69af0] bg-[var(--fai-field)]' : 'border-[var(--fai-line)] bg-[var(--fai-surface)]'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">{title}</h2>
                {popular && <span className="rounded-full bg-[var(--fai-accent-soft)] px-3 py-1 text-xs font-extrabold text-[var(--fai-accent)]">Popular</span>}
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
                <span className="text-[clamp(2rem,5vw,3rem)] font-extrabold leading-none tracking-tight">{price}</span>
                {price !== 'Free' && <span className="text-sm font-semibold text-[var(--fai-muted)]">INR</span>}
            </div>
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--fai-accent-soft)] p-3 text-sm font-extrabold text-[var(--fai-accent)]">
                <GiTwoCoins aria-hidden /> {coins} Interview Coins
            </p>
            <ul className="mb-5 mt-4 space-y-2">
                {features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm text-[var(--fai-muted)]">
                    <FiCheck className="mt-0.5 shrink-0 text-[#176048]" aria-hidden /> {feature}
                </li>)}
            </ul>
            <button type="button" onClick={onBuy} disabled={disabled}
                className="mt-auto min-h-12 w-full rounded-xl bg-[var(--fai-action)] px-3 py-2 text-sm font-extrabold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:cursor-not-allowed disabled:bg-[#eeedf3] disabled:text-[#5d5e72]">
                {button}
            </button>
        </article>
    )
}
