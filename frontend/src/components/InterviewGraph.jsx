import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';

function CustomTooltip({ active, payload }) {
    if (active && payload?.length) {
        return (
            <div className='surface-panel px-3 py-2 text-xs'>
                <p className="text-[var(--fai-muted)] mb-0.5">{payload[0]?.payload?.skill}</p>
                <p className="font-semibold text-[var(--fai-ink)]">{payload[0]?.value}%</p>

            </div>
        )
    }
}
function RadarCard({ title, data, count }) {
    return (

        <figure className='surface-panel min-w-0 p-4'>
            <figcaption className='mb-2 text-sm font-semibold'>{title}</figcaption>

            <div className='relative'>
                {count > 0 ? <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={data} cx="50%" cy="50%" outerRadius="62%">
                        <PolarGrid stroke="var(--fai-line)" gridType="circle" />
                        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                        <PolarAngleAxis dataKey="skill"
                            tick={{ fill: "var(--fai-muted)", fontSize: 11, fontWeight: 500 }} />
                        <Radar
                            name={title}
                            dataKey="score"
                            stroke="var(--fai-accent)"
                            fill="var(--fai-accent)"
                            fillOpacity={0.12}
                            isAnimationActive={false}
                            strokeWidth={2}
                            dot={{ r: 2.5, fill: "var(--fai-accent)", strokeWidth: 0 }} />
                        <Tooltip content={<CustomTooltip/>}/>
                    </RadarChart>
                </ResponsiveContainer> : <div className="field-surface grid min-h-20 place-items-center rounded-lg p-4 text-center text-sm text-[var(--fai-muted)]">
                    Complete an interview of this type to see your scores.
                </div>}
            </div>

        </figure>

    )
}

function InterviewGraph({ technicalData, hrData, technicalCount, hrCount }) {
    return (
        <div className='grid grid-cols-1 items-start gap-3 @min-[36rem]:grid-cols-2 @min-[36rem]:gap-4'>
            <RadarCard title={`Technical interviews (${technicalCount})`}
                data={technicalData} count={technicalCount}
            />
            <RadarCard title={`HR interviews (${hrCount})`}
                data={hrData} count={hrCount}
            />

        </div>
    )
}

export default InterviewGraph
