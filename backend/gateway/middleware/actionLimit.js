import redis from "../../shared/redis/redis.js";

export function limitActions(scope, count, windowSeconds) {
    return async (req, res, next) => {
        if (req.method !== "POST") return next();
        if (redis.status !== "ready") return res.status(503).json({ message: "This action is temporarily unavailable." });

        const key = `action-limit:${scope}:${req.user.userId}`;
        let results;
        try {
            results = await redis.multi().incr(key).expire(key, windowSeconds, "NX").ttl(key).exec();
            if (!results || results.some(([error]) => error)) throw new Error("Action limit unavailable");
        } catch {
            return res.status(503).json({ message: "This action is temporarily unavailable." });
        }

        const [[, attempts], , [, expiresIn]] = results;
        if (attempts <= count) return next();

        return res.set("Retry-After", String(expiresIn > 0 ? expiresIn : windowSeconds))
            .status(429).json({ message: "Too many requests. Please wait and try again." });
    };
}
