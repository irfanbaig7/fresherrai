function Statbox({ label, value, sub, subHighlight }) {
    return (
        <div className='surface-panel flex flex-col gap-1 p-4'>
            <p className='text-sm text-[var(--fai-muted)]'>{label}</p>
            <p className='text-2xl font-semibold tabular-nums'>{value}</p>
            {sub && (
                <p className='mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--fai-muted)]'>
                    {subHighlight && <strong className='font-semibold'>{subHighlight}</strong>}
                    <span>{sub}</span>
                </p>
            )}
        </div>
    )
}

export default Statbox
