import "dotenv/config"
import { existsSync } from "node:fs"
import { join, resolve } from "node:path"
import express from "express"
import proxy from "express-http-proxy"
import cors from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import { isAuth, optionalAuth } from "./middleware/isAuth.js"
import { proxyWithHeaders } from "./utils/proxyWithHeaders.js"
import { limitActions } from "./middleware/actionLimit.js"
import redis from "../shared/redis/redis.js"
const app = express()

const services = ["AUTH", "RESUME", "INTERVIEW", "ROADMAP", "BILLING"]
const serviceUrls = Object.fromEntries(services.map(service => {
    const key = `${service}_SERVICE_URL`
    const address = process.env[key]?.trim()
    if (!address) throw new Error(`${key} is required.`)
    return [service, address.includes("://") ? address : `http://${address}`]
}))

app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true
}))

app.use(morgan("dev"))
app.use(cookieParser())
app.post("/api/billing/webhook", proxy(serviceUrls.BILLING, {
    parseReqBody: false,
    proxyReqPathResolver: () => "/webhook",
}))
app.use(express.json())

const PORT = process.env.PORT || 6000

app.get("/readyz", async (_req, res) => {
    const checks = await Promise.allSettled(Object.values(serviceUrls).map(async serviceUrl => {
        const url = new URL("/readyz", serviceUrl)
        const response = await fetch(url, { signal: AbortSignal.timeout(1500) })
        await response.body?.cancel()
        return response.ok
    }))
    const ready = redis.status === "ready" && checks.every(result => result.status === "fulfilled" && result.value)
    return res.status(ready ? 200 : 503).json({ ready })
})


app.use("/api/auth" , proxy(serviceUrls.AUTH))
const limitAiActions = limitActions("ai", 30, 3600)
const limitBillingActions = limitActions("billing", 12, 900)
app.use("/api/resume", isAuth, limitAiActions, proxyWithHeaders(serviceUrls.RESUME, { limit: "21mb" }))
app.use("/api/interview", isAuth, limitAiActions, proxyWithHeaders(serviceUrls.INTERVIEW))
app.use("/api/roadmap", isAuth, limitAiActions, proxyWithHeaders(serviceUrls.ROADMAP))
app.use("/api/billing", isAuth, limitBillingActions, proxyWithHeaders(serviceUrls.BILLING))
const proxyCurrentSession = proxy(serviceUrls.AUTH, { proxyReqPathResolver: () => "/current-session" })
app.get("/api/me", optionalAuth, (req, res, next) =>
    req.user ? proxyCurrentSession(req, res, next) : getCurrentUser(req, res))

app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found." }))

if (process.env.PREPOK_FRONTEND_DIR) {
    const frontendDir = resolve(process.env.PREPOK_FRONTEND_DIR)
    const indexFile = join(frontendDir, "index.html")
    if (!existsSync(indexFile)) {
        throw new Error("PREPOK_FRONTEND_DIR must point to a built prepOk frontend.")
    }

    app.use("/assets", express.static(join(frontendDir, "assets"), { immutable: true, maxAge: "1y" }))
    app.use("/assets", (_req, res) => res.sendStatus(404))
    app.use(express.static(frontendDir, { index: false }))
    app.get("/{*path}", (req, res, next) => {
        if (!req.get("Accept")?.includes("text/html")) return next()
        return res.sendFile(indexFile, { headers: { "Cache-Control": "no-cache" } })
    })
} else {
    app.get("/", (_req, res) => res.send("Hello from Gateway"))
}

app.listen(PORT , ()=>{
    console.log(`Gateway Started on ${PORT}`)
})
