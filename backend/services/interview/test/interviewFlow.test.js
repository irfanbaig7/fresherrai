import assert from "node:assert/strict";
import { mock, test } from "node:test";

const userId = "507f1f77bcf86cd799439011";
const interviewId = "507f1f77bcf86cd799439012";
const locks = new Map();
let doc;
let evaluations = 0;
let failEvaluation = false;
let release;
let blocked;
let coins = 150;
const saved = [];

mock.module("../../../shared/redis/redis.js", { defaultExport: {
    status: "ready",
    async set(key, token) { if (locks.has(key)) return null; locks.set(key, token); return "OK"; },
    async eval(_script, _keys, key, token) { if (locks.get(key) === token) locks.delete(key); },
    async del() {},
} });
class CoinError extends Error {
    constructor(status, message) { super(message); this.status = status; }
}
mock.module("../../../shared/coins.js", { namedExports: {
    CoinError, checkCoins: async () => {}, getCoinBalance: async () => coins,
    saveWithCoins: async (_db, _req, cost, save) => {
        const data = await save({});
        coins -= cost;
        return { data, interviewCoin: coins };
    },
} });
mock.module("../models/interview.model.js", { defaultExport: {
    findOne(filter) {
        const match = filter._id ? filter._id === interviewId && filter.userId === userId
            : doc.status === filter.status && doc.role === filter.role && doc.started;
        return Object.assign(Promise.resolve(match ? doc : null), { sort: async () => match ? doc : null });
    },
    async create([data]) { doc = makeInterview([...data.questions]); Object.assign(doc, data, { started: true }); return [doc]; },
    async updateOne(_filter, update) {
        const date = Object.values(update.$set)[0];
        doc.questions[doc.currentQuestion].deadlineAt = date;
    },
} });
mock.module("../agents/interview.agent.js", { namedExports: { interviewAgent: async () => [newQuestion()] } });
mock.module("../agents/feedback.agent.js", { namedExports: { feedbackAgent: async ({ answer }) => {
    evaluations++;
    if (blocked) { const wait = blocked; blocked = null; await wait; }
    if (failEvaluation) throw new Error("AI failed");
    return { score: 80, strengths: [answer], gaps: [], breakdown: [] };
} } });

function newQuestion() {
    return { question: "What is event delegation?", kind: "theory", timer: 120, concepts: ["Bubbling"], feedback: {} };
}
function makeInterview(questions) {
    return {
        id: interviewId, userId, questions, currentQuestion: 0, status: "in-progress", type: "technical",
        async save() { saved.push(this.questions.map(q => q.outcome)); },
        set(values) { Object.assign(this, values); },
        toObject() { return { questions: this.questions, currentQuestion: this.currentQuestion, status: this.status }; },
    };
}
const { getInterview, startInterview, submitAnswer, cancelInterview } = await import("../controllers/interview.controller.js");
async function send(handler, body = {}, user = userId) {
    const res = { statusCode: 200, status(code) { this.statusCode = code; return this; }, set() { return this; }, json(data) { this.body = data; return this; } };
    await handler({ params: { id: interviewId }, headers: { "x-user-id": user }, body }, res);
    return res;
}

test("refresh preserves the deadline and hides future questions; a timed-out answer avoids AI", async () => {
    doc = makeInterview([newQuestion(), newQuestion()]);
    const a = await send(getInterview);
    const b = await send(getInterview);
    assert.equal(a.body.interview.questions[0].deadlineAt, b.body.interview.questions[0].deadlineAt);
    assert.equal(b.body.interview.questions[0].concepts, undefined);
    assert.deepEqual(b.body.interview.questions[1], {});
    doc.questions[0].deadlineAt = new Date(Date.now() - 500);
    const result = await send(submitAnswer, { interviewId, questionIndex: 0, answer: "Late response" });
    assert.equal(result.body.outcome, "timed-out");
    assert.equal(doc.currentQuestion, 1);
    assert.equal(evaluations, 0);
});

test("failed evaluation retains the original answer; concurrent and replayed submissions evaluate only once per completed answer", async () => {
    evaluations = 0;
    doc = makeInterview([newQuestion()]);
    await send(getInterview);
    const body = { interviewId, questionIndex: 0, answer: "The parent handles bubbled events." };
    failEvaluation = true;
    assert.equal((await send(submitAnswer, body)).statusCode, 503);
    assert.equal(saved.at(-1)[0], "evaluation-pending");
    assert.equal(doc.currentQuestion, 0);
    doc.questions[0].deadlineAt = new Date(Date.now() - 500);
    failEvaluation = false;
    blocked = new Promise(resolve => { release = resolve; });
    const first = send(submitAnswer, { ...body, answer: "Do not overwrite the saved answer." });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal((await send(submitAnswer, body)).statusCode, 409);
    release();
    assert.equal((await first).body.feedback.strengths[0], body.answer);
    assert.equal((await send(submitAnswer, body)).body.outcome, "evaluated");
    assert.equal(evaluations, 2);
});

test("empty answers, skips and cancellation are distinct and same-session starts debit once", async () => {
    doc = makeInterview([newQuestion()]);
    const body = { type: "technical", role: "Frontend Developer", experienceLevel: "fresher" };
    assert.equal((await send(startInterview, body)).body.interviewCoin, 100);
    assert.equal((await send(startInterview, body)).body.interviewCoin, 100);
    await send(getInterview);
    const answer = { interviewId, questionIndex: 0 };
    assert.equal((await send(submitAnswer, answer)).statusCode, 422);
    assert.equal((await send(submitAnswer, { ...answer, skip: true })).body.outcome, "skipped");
    assert.equal((await send(cancelInterview)).statusCode, 409);
    doc = makeInterview([newQuestion()]);
    assert.equal((await send(cancelInterview, {}, "507f1f77bcf86cd799439016")).statusCode, 404);
    assert.equal((await send(cancelInterview)).body.success, true);
    assert.equal(doc.status, "cancelled");
});
