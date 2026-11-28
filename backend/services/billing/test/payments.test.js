import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";

process.env.RAZORPAY_KEY_ID = "rzp_test_fixture";
process.env.RAZORPAY_KEY_SECRET = "test-key-secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook-secret";

const { paymentWebhook, recoverPayments } = await import("../controllers/billing.controller.js");
const { default: Billing } = await import("../models/billing.model.js");
const { default: razorpay } = await import("../configs/razorpay.js");
const { default: redis } = await import("../../../shared/redis/redis.js");
redis.disconnect();

const userId = "123456789012345678901234";
const order = { _id: "012345678901234567890123", userId, razorpayOrderId: "order_fixture", amount: 199, interviewCoins: 300 };
const payment = { id: "pay_fixture", order_id: order.razorpayOrderId, status: "captured", amount: 19900, currency: "INR" };

function response() {
    return {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        sendStatus(code) { this.statusCode = code; },
        json(payload) { this.payload = payload; },
    };
}

function request(entity = payment) {
    const body = Buffer.from(JSON.stringify({ event: "payment.captured", payload: { payment: { entity } } }, null, 2));
    const signature = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex");
    return { body, get: () => signature };
}

test("captured webhooks verify original bytes and credit an order only once", async (t) => {
    let balance = 150;
    let settled = false;
    const users = {
        async findOne() { return { interviewCoin: balance }; },
        async findOneAndUpdate(_filter, update) {
            balance += update.$inc.interviewCoin;
            return { interviewCoin: balance };
        },
    };
    t.mock.method(Billing, "findOne", async () => order);
    t.mock.method(Billing.db, "transaction", async (apply) => apply({}));
    t.mock.method(Billing.db, "useDb", () => ({ collection: () => users }));
    t.mock.method(Billing, "updateOne", async (filter) => {
        assert.equal(filter.coinsCreditedAt, null);
        const modifiedCount = settled ? 0 : 1;
        settled = true;
        return { modifiedCount };
    });

    const signed = request();
    const changed = response();
    await paymentWebhook({ ...signed, body: Buffer.concat([signed.body, Buffer.from(" ")]) }, changed);
    assert.equal(changed.statusCode, 400);
    assert.equal(balance, 150);

    const mismatched = response();
    await paymentWebhook(request({ ...payment, amount: 200 }), mismatched);
    assert.equal(mismatched.statusCode, 422);
    assert.equal(balance, 150);

    for (let attempt = 0; attempt < 2; attempt++) {
        const res = response();
        await paymentWebhook(signed, res);
        assert.equal(res.statusCode, 204);
        assert.equal(balance, 450);
    }
});

test("payment recovery can reach past the newest pending orders", async (t) => {
    const newerOrders = Array.from({ length: 5 }, (_, i) => ({
        ...order,
        _id: String(i + 1).repeat(24),
        razorpayOrderId: "order_newer_" + i,
    }));
    const users = {
        async findOne() { return { interviewCoin: 150 }; },
        async findOneAndUpdate() { return { interviewCoin: 450 }; },
    };
    t.mock.method(Billing.db, "useDb", () => ({ collection: () => users }));
    t.mock.method(Billing.db, "transaction", async (apply) => apply({}));
    t.mock.method(Billing, "updateOne", async () => ({ modifiedCount: 1 }));
    t.mock.method(redis, "get", async () => null);
    t.mock.method(Billing, "find", (filter) => {
        assert.equal(filter.userId, userId);
        return { sort: () => ({ limit: async () => filter._id ? [order] : [...newerOrders, order] }) };
    });
    t.mock.method(razorpay.orders, "fetchPayments", async (id) => ({ items: id === order.razorpayOrderId ? [payment] : [] }));

    const billingSession = { key: "test-session", userId };
    const first = response();
    await recoverPayments({ billingSession, body: {} }, first);
    assert.equal(first.payload.found, false);
    assert.equal(first.payload.nextCursor, newerOrders.at(-1)._id);

    const older = response();
    await recoverPayments({ billingSession, body: { cursor: first.payload.nextCursor } }, older);
    assert.equal(older.payload.credited, true);
    assert.equal(older.payload.interviewCoin, 450);
});
