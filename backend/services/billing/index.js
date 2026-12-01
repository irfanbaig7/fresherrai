import express from "express"
import "dotenv/config"
import { connectDB } from "./configs/db.js"
import billingRouter from "./routes/billing.route.js"
import { paymentWebhook } from "./controllers/billing.controller.js"
import mongoose from "mongoose"
import { serviceReadiness } from "../../shared/readiness.js"

const app = express()
app.get("/readyz", serviceReadiness(mongoose.connection))
app.post("/webhook", express.raw({ type: "application/json", limit: "128kb" }), paymentWebhook)
app.use(express.json())

const PORT = process.env.PORT || 6005

app.get("/",(req,res)=>{
    res.send("Hello from Billing-service")
})

app.use("/",billingRouter)

app.listen(PORT, process.env.HOST, () => {
    console.log(`Billing-service Started on ${PORT}`)
    connectDB()
    
})
