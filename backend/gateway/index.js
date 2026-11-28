import "dotenv/config"
import express from "express"
import proxy from "express-http-proxy"
import cors from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import { isAuth, optionalAuth } from "./middleware/isAuth.js"
import { proxyWithHeaders } from "./utils/proxyWithHeaders.js"
const app = express()

app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true
}))

app.use(morgan("dev"))
app.use(cookieParser())
app.post("/api/billing/webhook", proxy(process.env.BILLING_SERVICE_URL, {
    parseReqBody: false,
    proxyReqPathResolver: () => "/webhook",
}))
app.use(express.json())

const PORT = process.env.PORT || 6000

app.get("/" , (req,res)=>{
    res.send("Hello from Gateway")
})


app.use("/api/auth" , proxy(process.env.AUTH_SERVICE_URL))
app.use("/api/resume" ,isAuth, proxyWithHeaders(process.env.RESUME_SERVICE_URL, { limit: "21mb" }))
app.use("/api/interview",isAuth ,proxyWithHeaders(process.env.INTERVIEW_SERVICE_URL))
app.use("/api/roadmap",isAuth ,proxyWithHeaders(process.env.ROADMAP_SERVICE_URL))
app.use("/api/billing",isAuth ,proxyWithHeaders(process.env.BILLING_SERVICE_URL))
const proxyCurrentSession = proxy(process.env.AUTH_SERVICE_URL, { proxyReqPathResolver: () => "/current-session" })
app.get("/api/me", optionalAuth, (req, res, next) =>
    req.user ? proxyCurrentSession(req, res, next) : getCurrentUser(req, res))





app.listen(PORT , ()=>{
    console.log(`Gateway Started on ${PORT}`)
})
