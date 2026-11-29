import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
function Timer({timeLeft, totalTime}) {
   const percentage = (timeLeft/totalTime)*100
  const urgent = timeLeft <= 10
  return (
    <div className='field-surface size-16 tabular-nums rounded-full p-1' role="timer" aria-label={`${timeLeft} seconds remaining`}>
        <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
            textSize: "28px",
          pathColor: urgent ? "var(--fai-danger)" : "var(--fai-accent)",
          textColor: urgent ? "var(--fai-danger)" : "var(--fai-ink)",
          pathTransitionDuration: 0,
          trailColor: "var(--fai-line)",
        })}
        />
      
    </div>
  )
}

export default Timer
