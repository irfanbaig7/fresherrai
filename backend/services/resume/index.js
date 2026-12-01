import express from "express"
import "dotenv/config"
import { requireSession } from "../../shared/requireSession.js"
import { connectDB } from "./config/db.js"
import resumeRouter from "./routes/resume.route.js"
import mongoose from "mongoose"
import { serviceReadiness } from "../../shared/readiness.js"


const app = express()
app.get("/readyz", serviceReadiness(mongoose.connection))

app.use(express.json())


const PORT = process.env.PORT || 6002

app.get("/" , (req,res)=>{
    res.send("Hello from Resume-service")
})

app.use("/", requireSession, resumeRouter)

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "The PDF must be 20 MB or smaller." });
    if (error.status === 415) return res.status(415).json({ message: error.message });
    return res.status(400).json({ message: "The resume upload was incomplete. Please try again." });
});



app.listen(PORT, process.env.HOST, () => {
    console.log(`Resume-service Started on ${PORT}`)
    connectDB()
})
