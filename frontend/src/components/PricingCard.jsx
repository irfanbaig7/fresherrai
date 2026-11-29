import { FiCheck } from 'react-icons/fi'
import { GiTwoCoins } from 'react-icons/gi'

export default function PricingCard({ title, price, coins, button, features, disabled, onBuy }) {
    return (
        <article className="surface-panel flex w-full min-w-0 flex-col p-5 sm:p-6">
            <h2 className="text-lg font-semibold">{title}</h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
                <span className="text-[clamp(2rem,5vw,3rem)] font-semibold leading-none tracking-tight">{price}</span>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-[var(--fai-muted)]">
                <GiTwoCoins aria-hidden /> {coins} Interview Coins
            </p>
            <ul className="mb-5 mt-4 space-y-2">
                {features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm text-[var(--fai-muted)]">
                    <FiCheck className="mt-0.5 shrink-0 text-[var(--fai-positive)]" aria-hidden /> {feature}
                </li>)}
            </ul>
            <button type="button" onClick={onBuy} disabled={disabled}
                className="mt-auto min-h-12 w-full control-shape bg-[var(--fai-action)] px-3 py-2 text-sm font-semibold text-[var(--fai-on-action)] hover:bg-[var(--fai-action-hover)] disabled:cursor-not-allowed disabled:bg-[var(--fai-field)] disabled:text-[var(--fai-muted)]">
                {button}
            </button>
        </article>
    )
}
