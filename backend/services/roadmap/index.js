import express from "express"
import "dotenv/config"
import { requireSession } from "../../shared/requireSession.js"
import { connectDB } from "./configs/db.js"
import roadmapRouter from "./routes/roadmap.route.js"
import mongoose from "mongoose"
import { serviceReadiness } from "../../shared/readiness.js"

const app = express()
app.get("/readyz", serviceReadiness(mongoose.connection))
app.use(express.json())

const PORT = process.env.PORT || 6004

app.get("/", (_req, res) => res.json({ service: "roadmap", ok: true }))
app.use("/", requireSession, roadmapRouter)

app.listen(PORT, process.env.HOST, () => {
    console.log(`Roadmap-service Started on ${PORT}`)
    connectDB()
    
})
