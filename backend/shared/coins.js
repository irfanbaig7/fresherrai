import redis from "./redis/redis.js";

export class CoinError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function account(connection, userId) {
    if (typeof userId !== "string" || !/^[a-f0-9]{24}$/i.test(userId)) {
        throw new CoinError(401, "Sign in to continue.");
    }
    const users = connection.useDb(process.env.AUTH_DB_NAME || "user", { useCache: true }).collection("users");
    return { users, userId: new connection.base.Types.ObjectId(userId) };
}

export async function getCoinBalance(connection, userId) {
    const user = account(connection, userId);
    const match = await user.users.findOne({ _id: user.userId }, { projection: { interviewCoin: 1 } });
    if (!match) throw new CoinError(401, "Sign in again to continue.");
    return match.interviewCoin;
}

export async function checkCoins(connection, userId, cost) {
    if (await getCoinBalance(connection, userId) < cost) throw new CoinError(403, `You need ${cost} coins for this action.`);
}

export async function saveWithCoins(connection, req, cost, save) {
    const id = req.headers["x-user-id"];
    const { users, userId } = account(connection, id);
    const result = await connection.transaction(async (session) => {
        const user = await users.findOneAndUpdate(
            { _id: userId, interviewCoin: { $gte: cost } },
            { $inc: { interviewCoin: -cost } },
            { session, returnDocument: "after", projection: { interviewCoin: 1 } },
        );
        if (!user) throw new CoinError(403, `You need ${cost} coins for this action.`);
        return { data: await save(session), interviewCoin: user.interviewCoin };
    });

    const sessionId = req.headers.cookie?.match(/(?:^|;\s*)session=([a-f0-9-]{36})(?:;|$)/i)?.[1];
    if (sessionId) {
        const key = `session:${sessionId}`;
        try {
            const current = JSON.parse(await redis.get(key));
            if (current?.userId === id) {
                await redis.set(key, JSON.stringify({ ...current, interviewCoin: result.interviewCoin }), "XX", "KEEPTTL");
            }
        } catch {
            console.warn("Could not refresh the session coin balance");
        }
    }
    return result;
}
