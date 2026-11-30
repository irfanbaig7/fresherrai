import { randomUUID } from "node:crypto";
import redis from "./redis/redis.js";
import { CoinError } from "./coins.js";

export async function withRequestLock(key, run) {
    const token = randomUUID();
    if (redis.status !== "ready") throw new CoinError(503, "Request processing is temporarily unavailable.");
    if (await redis.set(key, token, "EX", 180, "NX") !== "OK") {
        throw new CoinError(409, "This request is already being processed. Try again shortly.");
    }
    try {
        return await run();
    } finally {
        await redis.eval(
            "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end return 0",
            1, key, token
        ).catch(() => console.warn("Could not release request lock"));
    }
}
