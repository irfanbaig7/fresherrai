import { FiBookOpen, FiChevronDown, FiClock, FiYoutube } from 'react-icons/fi'

const difficultyStyle = {
    Easy: 'bg-[var(--fai-accent-soft)] text-[var(--fai-accent)]',
    Medium: 'bg-[var(--fai-field)] text-[var(--fai-muted)]',
    Hard: 'bg-[var(--fai-danger-bg)] text-[var(--fai-danger)]',
}
const isWebLink = (value) => typeof value === 'string' && /^https?:\/\//i.test(value)

export default function ModuleCard({ mod, index }) {
    const resources = [
        { url: mod.youtube, label: 'Watch tutorial', icon: FiYoutube },
        { url: mod.article, label: 'Read article', icon: FiBookOpen },
    ].filter(({ url }) => isWebLink(url))

    return (
        <details className="group rounded-2xl border border-[var(--fai-line)] bg-[var(--fai-surface)] shadow-sm open:border-[var(--fai-accent)]">
            <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl p-3 sm:p-4 [&::-webkit-details-marker]:hidden">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--fai-accent-soft)] text-sm font-extrabold text-[var(--fai-accent)]">{index + 1}</span>
                <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-extrabold sm:text-base">{mod.title}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--fai-muted)]">
                        <FiClock aria-hidden /> {mod.duration}
                        {mod.difficulty && <span className={`rounded-full px-2 py-0.5 font-bold ${difficultyStyle[mod.difficulty] ?? 'bg-[var(--fai-field)]'}`}>{mod.difficulty}</span>}
                    </span>
                </span>
                <FiChevronDown className="shrink-0 text-[var(--fai-accent)] group-open:rotate-180" aria-hidden />
            </summary>
            <div className="space-y-3 border-t border-[var(--fai-line)] p-4 sm:px-5">
                <p className="break-words text-sm leading-6 text-[var(--fai-muted)]">{mod.description}</p>
                {resources.length > 0 && <div className="flex flex-wrap gap-2">
                    {resources.map(({ url, label, icon: Icon }) => (
                        <a key={label} href={url} target="_blank" rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--fai-accent-soft)] px-3 text-sm font-bold text-[var(--fai-accent)] hover:underline">
                            <Icon aria-hidden /> {label}
                        </a>
                    ))}
                </div>}
            </div>
        </details>
    )
}
