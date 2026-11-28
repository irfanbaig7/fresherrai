import redis from "../../shared/redis/redis.js"

const readSession = async (req, res, next, required) => {
    try {
        const sessionId = req.cookies?.session
        if ((sessionId || !required) && redis.status !== "ready") {
            return res.status(503).json({ message: "Sign-in is temporarily unavailable." })
        }

        if(!sessionId){
            if (!required) return next()
            return res.status(401).json({message:"Unauthorized"})
        }

        const session =await redis.get(`session:${sessionId}`)

        if(!session){
            if (!required) return next()
            return res.status(401).json({message:"Session Expired"})
        }

        req.user = JSON.parse(session);

        next();

    } catch {
        return res.status(503).json({ message: "Sign-in is temporarily unavailable." })
    }
}

export const isAuth = (req, res, next) => readSession(req, res, next, true)
export const optionalAuth = (req, res, next) => readSession(req, res, next, false)
