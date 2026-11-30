function ScoreCard({ title, count, scores, variant }) {
    const entries = count > 0
        ? scores.filter(({ skill, score }) => skill && Number.isFinite(score))
        : []

    return (
        <section className="workspace-panel workspace-scorecard" data-variant={variant}>
            <h4>{title}</h4>
            <p className="workspace-score-meta">{count} completed</p>
            {entries.length ? (
                <ul className="workspace-score-list">
                    {entries.map(({ skill, score }) => {
                        const value = Math.max(0, Math.min(100, Math.round(score)))
                        return (
                            <li key={skill}>
                                <div className="workspace-score-label">
                                    <span>{skill}</span>
                                    <span aria-hidden="true">{value}<span className="workspace-score-scale"> / 100</span></span>
                                </div>
                                <div className="workspace-score-track" role="meter" aria-label={skill}
                                    aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
                                    <span style={{ width: `${value}%` }} />
                                </div>
                            </li>
                        )
                    })}
                </ul>
            ) : (
                <p className="workspace-score-empty">
                    {count ? 'Scores are unavailable for these interviews.' : 'Complete an interview of this type to see your skill scores.'}
                </p>
            )}
        </section>
    )
}

export default function InterviewPerformance({ technicalData, hrData, technicalCount, hrCount }) {
    return (
        <div className="workspace-scorecards">
            <ScoreCard title="Technical interviews" count={technicalCount} scores={technicalData} variant="technical" />
            <ScoreCard title="HR interviews" count={hrCount} scores={hrData} variant="hr" />
        </div>
    )
}
