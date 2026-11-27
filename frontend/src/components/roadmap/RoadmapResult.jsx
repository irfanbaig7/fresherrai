import { FiClock, FiEdit2, FiLayers, FiTarget } from 'react-icons/fi'
import ModuleCard from './ModuleCard'

export default function RoadmapResult({ roadmap, onEdit }) {
    const modules = Array.isArray(roadmap.modules) ? roadmap.modules : []
    return (
        <section aria-labelledby="roadmap-result-heading">
            <div className="rounded-3xl border border-[var(--fai-line)] bg-[var(--fai-surface)] p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2 id="roadmap-result-heading" className="break-words text-[clamp(1.55rem,3vw,2.45rem)] font-extrabold leading-tight">{roadmap.title}</h2>
                        <p className="mt-2 text-sm text-[var(--fai-muted)]">Target salary: {roadmap.targetPackage}</p>
                    </div>
                    <button type="button" onClick={onEdit} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--fai-line)] px-3 text-sm font-bold text-[var(--fai-accent)] hover:bg-[var(--fai-accent-soft)]">
                        <FiEdit2 aria-hidden /> Edit plan inputs
                    </button>
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                    {[
                        { label: 'Level', value: roadmap.level, icon: FiTarget },
                        { label: 'Duration', value: roadmap.duration, icon: FiClock },
                        { label: 'Modules', value: modules.length, icon: FiLayers },
                    ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="min-w-0 rounded-xl bg-[var(--fai-field)] p-3 sm:p-4">
                            <dt className="flex items-center gap-1.5 text-xs font-bold text-[var(--fai-muted)]"><Icon aria-hidden /> {label}</dt>
                            <dd className="mt-1 break-words text-sm font-extrabold sm:text-base">{value ?? '—'}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <h3 className="mb-3 mt-6 text-lg font-extrabold sm:text-xl">Learning modules</h3>
            <ol className="space-y-3">
                {modules.map((module, index) => <li key={`${module.title}-${index}`}><ModuleCard mod={module} index={index} /></li>)}
            </ol>
        </section>
    )
}
