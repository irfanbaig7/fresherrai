import redis from "../../shared/redis/redis.js"

const readSession = async (req, res, next, required) => {
    try {
        const sessionId = req.cookies?.session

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

    } catch (error) {
         return res.status(500).json({message:error.message});
    }
}

export const isAuth = (req, res, next) => readSession(req, res, next, true)
export const optionalAuth = (req, res, next) => readSession(req, res, next, false)
