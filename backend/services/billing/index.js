import express from "express"
import "dotenv/config"
import { connectDB } from "./configs/db.js"
import billingRouter from "./routes/billing.route.js"
import { paymentWebhook } from "./controllers/billing.controller.js"

const app = express()
app.post("/webhook", express.raw({ type: "application/json", limit: "128kb" }), paymentWebhook)
app.use(express.json())

const PORT = process.env.PORT || 6005

app.get("/",(req,res)=>{
    res.send("Hello from Billing-service")
})

app.use("/",billingRouter)

app.listen(PORT , ()=>{
    console.log(`Billing-service Started on ${PORT}`)
    connectDB()
    
})
