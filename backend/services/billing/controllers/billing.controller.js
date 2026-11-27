import { createHmac, timingSafeEqual } from "node:crypto";
import redis from "../../../shared/redis/redis.js";
import razorpay from "../configs/razorpay.js";
import Billing from "../models/billing.model.js";

const PLANS = {
    starter: { amount: 199, interviewCoins: 300 },
};

export async function requireBillingSession(req, res, next) {
    const sessionId = req.headers.cookie?.match(/(?:^|;\s*)session=([a-f0-9-]{36})(?:;|$)/i)?.[1];
    if (!sessionId) return res.status(401).json({ message: "Sign in to manage payments" });

    const key = `session:${sessionId}`;
    const session = JSON.parse(await redis.get(key));
    if (!session?.userId) return res.status(401).json({ message: "Your session has expired" });

    req.billingSession = { key, userId: session.userId };
    next();
}

export async function createOrder(req, res) {
    const { planId } = req.body ?? {};
    const plan = typeof planId === "string" && Object.hasOwn(PLANS, planId) ? PLANS[planId] : null;
    if (!plan) return res.status(400).json({ message: "Invalid plan" });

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

async function creditCapturedPayment(payment, captured, billingSession, res) {
    if (captured.order_id !== payment.razorpayOrderId ||
        captured.amount !== payment.amount * 100 || captured.currency !== "INR") {
        return res.status(422).json({ message: "Razorpay payment does not match this order" });
    }
    if (captured.status !== "captured") {
        return res.status(409).json({ message: "Payment is not captured yet. Use Recover payment to check again." });
    }

    // Both databases share the same MongoDB client so the order marker and credit commit together.
    const users = Billing.db.useDb(process.env.AUTH_DB_NAME || "user", { useCache: true }).collection("users");
    const result = await Billing.db.transaction(async (session) => {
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

    await syncSessionBalance(billingSession, result.interviewCoin);
    return res.json({ success: true, ...result });
}

export async function verifyPayment(req, res) {
    const {
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
    } = req.body ?? {};
    if (typeof orderId !== "string" || typeof paymentId !== "string" ||
        typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) {
        return res.status(400).json({ message: "Checkout did not return valid payment details" });
    }

    try {
        const { billingSession } = req;
        const payment = await Billing.findOne({ razorpayOrderId: orderId, userId: billingSession.userId });
        if (!payment) return res.status(404).json({ message: "Payment not found" });

        const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${payment.razorpayOrderId}|${paymentId}`).digest();
        if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) {
            return res.status(400).json({ message: "Razorpay payment signature did not match" });
        }

        // A signed checkout receipt lets the user recover a captured payment after a reload.
        await Billing.updateOne(
            { _id: payment._id, coinsCreditedAt: null, status: { $ne: "paid" } },
            { $set: { razorpayPaymentId: paymentId, razorpaySignature: signature } },
        );
        const captured = await razorpay.payments.fetch(paymentId);
        return await creditCapturedPayment(payment, captured, billingSession, res);
    } catch (error) {
        console.error("Billing verification failed:", error.name);
        return res.status(503).json({ message: "Could not check or credit this payment. Use Recover payment to retry." });
    }
}

export async function recoverPayments(req, res) {
    try {
        const { billingSession } = req;
        const pendingOrders = await Billing.find({
            userId: billingSession.userId,
            razorpayOrderId: { $type: "string" },
            coinsCreditedAt: null,
        }).sort({ createdAt: -1 }).limit(5);

        for (const order of pendingOrders) {
            const { items } = await razorpay.orders.fetchPayments(order.razorpayOrderId);
            const captured = items.find((payment) => payment.status === "captured");
            if (captured) return await creditCapturedPayment(order, captured, billingSession, res);
        }
        return res.status(404).json({ message: "No recent captured payment is waiting for coins." });
    } catch (error) {
        console.error("Billing recovery failed:", error.name);
        return res.status(503).json({ message: "Could not recover the payment. Try again later." });
    }
}
