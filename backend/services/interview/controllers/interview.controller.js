import { checkCoins, CoinError, getCoinBalance, saveWithCoins } from "../../../shared/coins.js";
import redis from "../../../shared/redis/redis.js";
import { withRequestLock } from "../../../shared/requestLock.js";
import Interview from "../models/interview.model.js";
import { interviewAgent } from "../agents/interview.agent.js";
import { feedbackAgent } from "../agents/feedback.agent.js";
import { codeInput, summarizeQuestions } from "../agents/interviewAssessment.js";

const validId = id => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
const legacyTimeout = "No answer provided. Time over.";

function publicInterview(interview) {
    const data = interview.toObject();
    data.questions = data.questions.map(({ concepts: _private, ...question }, index) =>
        data.status === "in-progress" && index > data.currentQuestion ? {} : question);
    return data;
}

async function invalidate(userId) {
    await redis.del("interviews:" + userId).catch(() => console.warn("Could not refresh interview history"));
}

function replyError(res, error, message = "The interview request could not finish. Try again.") {
    if (error instanceof CoinError) return res.status(error.status).json({ message: error.message });
    if (error.name === "VersionError") {
        return res.status(409).json({ message: "This interview changed. Reload to continue." });
    }
    console.error("Interview operation failed:", error.name, error.status ?? "");
    return res.status(503).json({ message });
}

export async function startInterview(req, res) {
    const userId = req.headers["x-user-id"];
    const { type, role, useResume = false, resume, experienceLevel = "fresher" } = req.body ?? {};
    if (!["technical", "hr"].includes(type) || !["fresher", "mid", "senior"].includes(experienceLevel) ||
        typeof role !== "string" || !role.trim() || role.length > 120 || typeof useResume !== "boolean") {
        return res.status(400).json({ message: "Enter a role and select a valid interview type and experience level." });
    }
    if (useResume && (!resume || typeof resume !== "object" || Array.isArray(resume))) {
        return res.status(400).json({ message: "Upload a resume or turn off Use Resume." });
    }
    const resumeContext = useResume ? Object.fromEntries(["skills", "experience", "projects", "suggestedRole"]
        .filter(key => typeof resume[key] === "string" || Array.isArray(resume[key]))
        .map(key => [key, (Array.isArray(resume[key]) ? resume[key].filter(item => typeof item === "string").slice(0, 15).join("; ") : resume[key]).slice(0, 1800)])) : undefined;
    try {
        return await withRequestLock("interview:start:" + userId, async () => {
            const identity = { userId, type, role: role.trim(), experienceLevel, useResume, status: "in-progress" };
            const existing = await Interview.findOne(identity).sort({ createdAt: -1 });
            if (existing) return res.json({ success: true, interviewId: existing.id, interviewCoin: await getCoinBalance(Interview.db, userId) });
            await checkCoins(Interview.db, userId, 50);
            const questions = await interviewAgent({ ...identity, resume: resumeContext });
            const { data, interviewCoin } = await saveWithCoins(Interview.db, req, 50, async session => {
                const [interview] = await Interview.create([{ ...identity, questions }], { session });
                return interview;
            });
            await invalidate(userId);
            return res.json({ success: true, interviewId: data.id, interviewCoin });
        });
    } catch (error) {
        return replyError(res, error);
    }
}

function answerResponse(interview, index) {
    const question = interview.questions[index];
    return {
        success: true,
        completed: interview.status === "completed",
        currentQuestion: interview.currentQuestion,
        feedback: question.feedback,
        outcome: question.outcome,
    };
}

export async function submitAnswer(req, res) {
    const { interviewId, answer = "", questionIndex, code, skip = false } = req.body ?? {};
    const userId = req.headers["x-user-id"];
    const source = code === undefined || code === null ? { success: true, data: undefined } : codeInput.safeParse(code);
    if (!validId(interviewId) || !Number.isSafeInteger(questionIndex) || questionIndex < 0 ||
        typeof answer !== "string" || answer.length > 20000 || !source.success || typeof skip !== "boolean") {
        return res.status(400).json({ message: "Invalid interview answer, code, or question index." });
    }

    try {
        return await withRequestLock("interview:work:" + interviewId, async () => {
            const interview = await Interview.findOne({ _id: interviewId, userId });
            if (!interview) return res.status(404).json({ message: "Interview not found." });
            if (interview.status === "cancelled") return res.status(409).json({ message: "This interview was cancelled." });
            const question = interview.questions[questionIndex];
            if (questionIndex === interview.currentQuestion - 1 && question) return res.json(answerResponse(interview, questionIndex));
            if (interview.status !== "in-progress" || !question || questionIndex !== interview.currentQuestion) {
                return res.status(409).json({ message: "The interview moved to another question. Reload to continue." });
            }
            if (!question.deadlineAt) return res.status(409).json({ message: "Reload this question before submitting." });

            if (question.outcome !== "evaluation-pending") {
                if (Date.now() >= question.deadlineAt.getTime()) {
                    question.outcome = "timed-out";
                } else if (skip) {
                    question.outcome = "skipped";
                } else {
                    if (!answer.trim() && !source.data) return res.status(422).json({ message: "Enter an answer or choose Skip." });
                    question.userAnswer = answer;
                    question.code = source.data;
                    question.outcome = "evaluation-pending";
                    await interview.save();
                }
            }

            if (question.outcome === "evaluation-pending") {
                const kind = question.kind ?? (interview.type === "hr" ? "behavioral" : question.code ? "coding" : "theory");
                const feedback = await feedbackAgent({
                    question: question.question, answer: question.userAnswer, code: question.code?.toObject(),
                    kind, concepts: question.concepts,
                });
                question.kind = kind;
                question.feedback = feedback;
                question.outcome = "evaluated";
            }

            interview.currentQuestion++;
            if (interview.currentQuestion === interview.questions.length) {
                interview.status = "completed";
                interview.set(summarizeQuestions(interview.questions));
            }
            await interview.save();
            await invalidate(userId);
            return res.json(answerResponse(interview, questionIndex));
        });
    } catch (error) {
        return replyError(res, error, "Evaluation could not finish. Retry this answer.");
    }
}

export async function getInterview(req, res) {
    const { id } = req.params;
    const userId = req.headers["x-user-id"];
    if (!validId(id)) return res.status(404).json({ message: "Interview not found." });
    try {
        let interview = await Interview.findOne({ _id: id, userId });
        if (!interview) return res.status(404).json({ message: "Interview not found." });
        const index = interview.currentQuestion;
        const question = interview.questions[index];
        if (interview.status === "in-progress" && question && !question.deadlineAt) {
            const path = "questions." + index + ".deadlineAt";
            await Interview.updateOne({ _id: id, userId, currentQuestion: index, status: "in-progress", [path]: null },
                { $set: { [path]: new Date(Date.now() + question.timer * 1000) }, $inc: { __v: 1 } });
            interview = await Interview.findOne({ _id: id, userId });
        }
        return res.set("Cache-Control", "no-store").json({ success: true, interview: publicInterview(interview), serverTime: Date.now() });
    } catch (error) {
        return replyError(res, error);
    }
}

export async function cancelInterview(req, res) {
    const { id } = req.params;
    const userId = req.headers["x-user-id"];
    if (!validId(id)) return res.status(404).json({ message: "Interview not found." });
    try {
        return await withRequestLock("interview:work:" + id, async () => {
            const interview = await Interview.findOne({ _id: id, userId });
            if (!interview) return res.status(404).json({ message: "Interview not found." });
            if (interview.status === "completed") return res.status(409).json({ message: "A completed interview cannot be cancelled." });
            if (interview.status !== "cancelled") {
                interview.status = "cancelled";
                await interview.save();
            }
            await invalidate(userId);
            return res.json({ success: true });
        });
    } catch (error) {
        return replyError(res, error);
    }
}

export async function getAllInterviews(req, res) {
    const userId = req.headers["x-user-id"];
    try {
        const key = "interviews:" + userId;
        const cached = await redis.get(key).catch(() => null);
        if (cached) {
            const payload = JSON.parse(cached);
            if (payload.stats?.answeredQuestions !== undefined) return res.json(payload);
        }
        const records = await Interview.find({ userId }).sort({ createdAt: -1 }).lean();
        const completed = records.filter(item => item.status === "completed");
        const questions = records.flatMap(item => item.questions);
        const stats = {
            totalInterviews: records.length, totalQuestions: questions.length, completed: completed.length,
            answeredQuestions: questions.filter(item => item.code || (item.userAnswer?.trim() && item.userAnswer !== legacyTimeout)).length,
            averageScore: completed.length ? completed.reduce((sum, item) => sum + item.overallScore, 0) / completed.length : 0,
        };
        function averages(type) {
            const interviews = completed.filter(item => item.type === type);
            const totals = new Map();
            for (const item of interviews.flatMap(interview => interview.questions)) {
                if ((item.outcome && item.outcome !== "evaluated") || item.userAnswer === legacyTimeout) continue;
                const criteria = item.feedback?.breakdown?.length ? item.feedback.breakdown.map(part => [part.criterion, part.score * 100 / part.weight])
                    : [["Correctness", item.feedback?.correctness], ["Clarity", item.feedback?.clarity], ["Relevance", item.feedback?.relevance], ["Detail", item.feedback?.detail], ["Efficiency", item.feedback?.efficiency], ["Communication", item.feedback?.communication], ["Problem solving", item.feedback?.problemSolving], ["Creativity", item.feedback?.creativity]];
                for (const [name, score] of criteria) {
                    if (!Number.isFinite(score)) continue;
                    const item = totals.get(name) ?? { total: 0, count: 0 };
                    totals.set(name, { total: item.total + score, count: item.count + 1 });
                }
            }
            return [interviews.length, Array.from(totals, ([skill, entry]) => ({ skill, score: Math.round(entry.total / entry.count) }))];
        }
        const [technicalCount, technicalData] = averages("technical");
        const [hrCount, hrData] = averages("hr");
        const interviews = records.map(({ _id, role, type, status, currentQuestion, createdAt }) => ({ _id, role, type, status, currentQuestion, createdAt }));
        const payload = { success: true, interviews, stats, technicalCount, technicalData, hrCount, hrData };
        await redis.set(key, JSON.stringify(payload), "EX", 600).catch(() => console.warn("Could not cache interview history"));
        return res.json(payload);
    } catch (error) {
        return replyError(res, error);
    }
}
