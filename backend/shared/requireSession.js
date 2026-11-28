import redis from "./redis/redis.js";

export async function requireSession(req, res, next) {
    const sessionId = req.headers.cookie?.match(/(?:^|;\s*)session=([a-f0-9-]{36})(?:;|$)/i)?.[1];
    if (!sessionId) return res.status(401).json({ message: "Sign in to continue." });
    if (redis.status !== "ready") return res.status(503).json({ message: "Session verification is temporarily unavailable." });

    try {
        const session = JSON.parse(await redis.get(`session:${sessionId}`));
        if (typeof session?.userId !== "string" || !/^[a-f0-9]{24}$/i.test(session.userId)) {
            return res.status(401).json({ message: "Your session has expired. Sign in again." });
        }
        req.headers["x-user-id"] = session.userId;
    } catch {
        return res.status(503).json({ message: "Session verification is temporarily unavailable." });
    }
    return next();
}
