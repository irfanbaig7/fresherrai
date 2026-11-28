import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
function Timer({timeLeft, totalTime}) {
   const percentage = (timeLeft/totalTime)*100
  const urgent = timeLeft <= 10
  return (
    <div className='h-20 w-20' role="timer" aria-label={`${timeLeft} seconds remaining`}>
        <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
            textSize: "28px",
          pathColor: urgent ? "#f87171" : "#34d399",
          textColor: urgent ? "#fca5a5" : "#f8fafc",
          trailColor: "#374151",
        })}
        />
      
    </div>
  )
}

export default Timer
