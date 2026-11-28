import redis from "./redis/redis.js";

export function serviceReadiness(database) {
    return (_req, res) => {
        const ready = database.readyState === 1 && redis.status === "ready";
        return res.status(ready ? 200 : 503).json({ ready });
    };
}
