import { motion } from "motion/react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';

function CustomTooltip({ active, payload }) {
    if (active && payload?.length) {
        return (
            <div className='clay-panel px-3 py-2 text-xs'>
                <p className="text-[var(--fai-muted)] mb-0.5">{payload[0]?.payload?.skill}</p>
                <p className="font-bold text-[var(--fai-ink)]">{payload[0]?.value}%</p>

            </div>
        )
    }
}
function RadarCard({ title, data, color, index, count }) {
    return (

        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 + index * 0.1 }}
            whileHover={{ y: -4 }}
            className='clay-panel min-w-0 p-3 md:p-4'>

            <div className='relative'>
                {count > 0 ? <ResponsiveContainer width="100%" height={180}>
                    <RadarChart data={data} cx="50%" cy="50%" outerRadius="68%">
                        <PolarGrid stroke="var(--fai-line)" gridType="circle" />
                        <PolarAngleAxis dataKey="skill"
                            tick={{ fill: "var(--fai-muted)", fontSize: 9, fontWeight: 500 }} />
                        <Radar
                            name={title}
                            dataKey="score"
                            stroke={color}
                            fill={color}
                            fillOpacity={0.15}
                            strokeWidth={2}
                            dot={{ r: 2.5, fill: color, strokeWidth: 0 }} />
                        <Tooltip content={<CustomTooltip/>}/>
                    </RadarChart>
                </ResponsiveContainer> : <div className="clay-well grid min-h-[180px] place-items-center rounded-2xl p-4 text-center text-sm text-[var(--fai-muted)]">
                    Complete an interview of this type to see your scores.
                </div>}
                <p className='text-[var(--fai-ink)] font-semibold text-xs text-center mt-2'>
                    {title}
                </p>
            </div>

        </motion.div>

    )
}

function InterviewGraph({ technicalData, hrData, technicalCount, hrCount }) {
    return (
        <div className='grid grid-cols-1 gap-3 @min-[36rem]:grid-cols-2 @min-[36rem]:gap-4'>
            <RadarCard title={`Technical Interviews (${technicalCount})`}
                data={technicalData} color="var(--fai-accent)" index={0} count={technicalCount}
            />
            <RadarCard title={`HR Interviews (${hrCount})`}
                data={hrData} color="var(--clay-positive)" index={1} count={hrCount}
            />

        </div>
    )
}

export default InterviewGraph
