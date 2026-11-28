import { createHmac, timingSafeEqual } from "node:crypto";
import redis from "../../../shared/redis/redis.js";
import razorpay from "../configs/razorpay.js";
import Billing from "../models/billing.model.js";

const PLANS = {
    starter: { amount: 199, interviewCoins: 300 },
};
const RECOVERY_PAGE_SIZE = 5;
const HEX_SIGNATURE = /^[a-f0-9]{64}$/i;
const OBJECT_ID = /^[a-f0-9]{24}$/i;

class PaymentStateError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function usersCollection() {
    return Billing.db.useDb(process.env.AUTH_DB_NAME || "user", { useCache: true }).collection("users");
}

function signatureMatches(body, signature, secret) {
    if (typeof signature !== "string" || !HEX_SIGNATURE.test(signature) || !secret) return false;
    const expected = createHmac("sha256", secret).update(body).digest();
    return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export async function requireBillingSession(req, res, next) {
    const sessionId = req.headers.cookie?.match(/(?:^|;\s*)session=([a-f0-9-]{36})(?:;|$)/i)?.[1];
    if (!sessionId) return res.status(401).json({ message: "Sign in to manage payments" });

    const key = `session:${sessionId}`;
    if (redis.status !== "ready") return res.status(503).json({ message: "Billing is temporarily unavailable." });
    try {
        const session = JSON.parse(await redis.get(key));
        if (!OBJECT_ID.test(session?.userId ?? "")) return res.status(401).json({ message: "Your session has expired" });
        req.billingSession = { key, userId: session.userId };
    } catch {
        return res.status(503).json({ message: "Billing is temporarily unavailable." });
    }
    next();
}

export async function createOrder(req, res) {
    const { planId } = req.body ?? {};
    const plan = typeof planId === "string" && Object.hasOwn(PLANS, planId) ? PLANS[planId] : null;
    if (!plan) return res.status(400).json({ message: "Invalid plan" });
    if (!razorpay) return res.status(503).json({ message: "Demo checkout is temporarily unavailable." });

    try {
        const order = await razorpay.orders.create({
            amount: plan.amount * 100,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        });
        await Billing.create({
            userId: req.billingSession.userId,
            amount: plan.amount,
            interviewCoins: plan.interviewCoins,
            razorpayOrderId: order.id,
        });
        return res.status(201).json({ success: true, order });
    } catch (error) {
        console.error("Could not create a Razorpay order:", error.name);
        return res.status(502).json({ message: "Could not start checkout. Try again." });
    }
}

async function syncSessionBalance(session, interviewCoin) {
    try {
        const user = JSON.parse(await redis.get(session.key));
        if (user?.userId === session.userId) {
            await redis.set(session.key, JSON.stringify({ ...user, interviewCoin }), "XX", "KEEPTTL");
        }
    } catch {
        console.error("Could not refresh the billing session balance");
    }
}

async function creditCapturedPayment(payment, captured) {
    if (typeof captured.id !== "string" || captured.order_id !== payment.razorpayOrderId ||
        captured.amount !== payment.amount * 100 || captured.currency !== "INR") {
        throw new PaymentStateError(422, "Razorpay payment does not match this order");
    }
    if (captured.status !== "captured") {
        throw new PaymentStateError(409, "Payment is not captured yet. Use Recover payment to check again.");
    }

    // Both databases share the same MongoDB client so the order marker and credit commit together.
    const users = usersCollection();
    return Billing.db.transaction(async (session) => {
        const order = await Billing.updateOne(
            { _id: payment._id, userId: payment.userId, coinsCreditedAt: null },
            { $set: { status: "paid", razorpayPaymentId: captured.id, coinsCreditedAt: new Date() } },
            { session },
        );
        const credited = order.modifiedCount === 1;
        const userFilter = { _id: payment.userId };
        const user = credited
            ? await users.findOneAndUpdate(
                userFilter,
                { $inc: { interviewCoin: payment.interviewCoins } },
                { session, returnDocument: "after", projection: { interviewCoin: 1 } },
            )
            : await users.findOne(userFilter, { session, projection: { interviewCoin: 1 } });
        if (!user) throw new Error("Billing user not found");
        return { credited, interviewCoin: user.interviewCoin };
    });

}

export async function verifyPayment(req, res) {
    if (!razorpay) return res.status(503).json({ message: "Demo checkout is temporarily unavailable." });
    const {
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
    } = req.body ?? {};
    if (typeof orderId !== "string" || typeof paymentId !== "string" ||
        typeof signature !== "string" || !HEX_SIGNATURE.test(signature)) {
        return res.status(400).json({ message: "Checkout did not return valid payment details" });
    }

    try {
        const { billingSession } = req;
        const payment = await Billing.findOne({ razorpayOrderId: orderId, userId: billingSession.userId });
        if (!payment) return res.status(404).json({ message: "Payment not found" });

        if (!signatureMatches(`${payment.razorpayOrderId}|${paymentId}`, signature, process.env.RAZORPAY_KEY_SECRET)) {
            return res.status(400).json({ message: "Razorpay payment signature did not match" });
        }

        // A signed checkout receipt lets the user recover a captured payment after a reload.
        await Billing.updateOne(
            { _id: payment._id, coinsCreditedAt: null, status: { $ne: "paid" } },
            { $set: { razorpayPaymentId: paymentId, razorpaySignature: signature } },
        );
        const captured = await razorpay.payments.fetch(paymentId);
        const result = await creditCapturedPayment(payment, captured);
        await syncSessionBalance(billingSession, result.interviewCoin);
        return res.json({ success: true, ...result });
    } catch (error) {
        if (error instanceof PaymentStateError) return res.status(error.status).json({ message: error.message });
        console.error("Billing verification failed:", error.name);
        return res.status(503).json({ message: "Could not check or credit this payment. Use Recover payment to retry." });
    }
}

export async function recoverPayments(req, res) {
    if (!razorpay) return res.status(503).json({ message: "Demo checkout is temporarily unavailable." });
    const { cursor } = req.body ?? {};
    if (cursor !== undefined && (typeof cursor !== "string" || !OBJECT_ID.test(cursor))) {
        return res.status(400).json({ message: "Invalid payment recovery cursor." });
    }

    try {
        const { billingSession } = req;
        const pendingOrders = await Billing.find({
            userId: billingSession.userId,
            razorpayOrderId: { $type: "string" },
            coinsCreditedAt: null,
            ...(cursor && { _id: { $lt: cursor } }),
        }).sort({ _id: -1 }).limit(RECOVERY_PAGE_SIZE + 1);

        const page = pendingOrders.slice(0, RECOVERY_PAGE_SIZE);
        const nextCursor = pendingOrders.length > page.length ? String(page.at(-1)._id) : null;
        for (const order of page) {
            const { items } = await razorpay.orders.fetchPayments(order.razorpayOrderId);
            const captured = items.find((payment) => payment.status === "captured");
            if (captured) {
                const result = await creditCapturedPayment(order, captured);
                await syncSessionBalance(billingSession, result.interviewCoin);
                return res.json({ success: true, ...result, found: true, nextCursor: null });
            }
        }

        const userId = new Billing.db.base.Types.ObjectId(billingSession.userId);
        const user = await usersCollection().findOne({ _id: userId }, { projection: { interviewCoin: 1 } });
        if (!user) return res.status(401).json({ message: "Sign in again to continue." });
        await syncSessionBalance(billingSession, user.interviewCoin);
        return res.json({ success: true, credited: false, found: false, nextCursor, interviewCoin: user.interviewCoin });
    } catch (error) {
        if (error instanceof PaymentStateError) return res.status(error.status).json({ message: error.message });
        console.error("Billing recovery failed:", error.name);
        return res.status(503).json({ message: "Could not recover the payment. Try again later." });
    }
}

export async function paymentWebhook(req, res) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!razorpay || !secret?.trim()) return res.sendStatus(503);
    if (!Buffer.isBuffer(req.body)) return res.sendStatus(415);
    if (!signatureMatches(req.body, req.get("x-razorpay-signature"), secret)) return res.sendStatus(400);

    let event;
    try {
        event = JSON.parse(req.body);
    } catch {
        return res.sendStatus(400);
    }
    if (event?.event !== "payment.captured") return res.sendStatus(204);
    const captured = event.payload?.payment?.entity;
    if (typeof captured?.order_id !== "string") return res.sendStatus(400);

    try {
        const order = await Billing.findOne({ razorpayOrderId: captured.order_id });
        if (!order) return res.sendStatus(204);
        await creditCapturedPayment(order, captured);
        return res.sendStatus(204);
    } catch (error) {
        console.error("Razorpay webhook reconciliation failed:", error.name);
        return res.sendStatus(error instanceof PaymentStateError ? error.status : 503);
    }
}
