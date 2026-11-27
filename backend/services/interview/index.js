import express from "express"
import "dotenv/config"
import { requireSession } from "../../shared/requireSession.js"
import { connectDB } from "./config/db.js"
import interviewRouter from "./routes/interview.route.js"

const app = express()

app.use(express.json())

const PORT = process.env.PORT || 6003

app.get("/" , (req,res)=>{
    res.send("Hello from Interview-service")
})


app.use("/", requireSession, interviewRouter)


app.listen(PORT , ()=>{
    console.log(`Interview-service Started on ${PORT}`)
    connectDB()
})
