import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
function Timer({timeLeft, totalTime}) {
   const percentage = (timeLeft/totalTime)*100
  const urgent = timeLeft <= 10
  return (
    <div className='clay-studio-well h-20 w-20 rounded-full p-1' role="timer" aria-label={`${timeLeft} seconds remaining`}>
        <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
            textSize: "28px",
          pathColor: urgent ? "#ff9fae" : "#c8a8ff",
          textColor: urgent ? "#ffd1d8" : "#faf2ff",
          trailColor: "#6a537b",
        })}
        />
      
    </div>
  )
}

export default Timer
