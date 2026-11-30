import { createHash } from "node:crypto";
import { withRequestLock } from "../../../shared/requestLock.js";
import { validatePrepFeedback } from "../agents/prepAssessment.js";
import { checkCoins, CoinError, getCoinBalance, saveWithCoins } from "../../../shared/coins.js";
import { generatePrepFeedback } from "../agents/prep.agent.js";
import Resume from "../models/resume.model.js";

const COST = 10;

function inputText(value, min, max) {
    const text = typeof value === "string" ? value.trim() : "";
    return text.length >= min && text.length <= max ? text : null;
}

async function respondWithFeedback(req, res, tool, getInput) {
    const userId = req.headers["x-user-id"];
    try {
        const input = await getInput(userId);
        const key = createHash("sha256").update(JSON.stringify([userId, tool, input])).digest("hex");
        const assessments = Resume.db.collection("prep_assessments");
        const result = await withRequestLock("prep:" + key, async () => {
            const saved = await assessments.findOne({ _id: key });
            if (saved) return { data: saved.data, interviewCoin: await getCoinBalance(Resume.db, userId) };
            await checkCoins(Resume.db, userId, COST);
            const output = await generatePrepFeedback(tool, input, value => validatePrepFeedback(tool, value, input));
            if (output.status === "unassessable") throw new CoinError(422, output.reason);
            try {
                return await saveWithCoins(Resume.db, req, COST, async (session) => {
                    await assessments.insertOne({ _id: key, userId, tool, data: output, createdAt: new Date() }, { session });
                    return output;
                });
            } catch (error) {
                if (error.code !== 11000) throw error;
                const existing = await assessments.findOne({ _id: key });
                if (!existing) throw error;
                return { data: existing.data, interviewCoin: await getCoinBalance(Resume.db, userId) };
            }
        });
        return res.json({ success: true, ...result });
    } catch (error) {
        if (error instanceof CoinError) return res.status(error.status).json({ message: error.message });
        console.error("Career prep feedback failed:", tool, error.name, error.status ?? "");
        return res.status(503).json({ message: "Feedback could not be generated. No coins were used. Try again." });
    }
}

export function jobMatch(req, res) {
    const { jobDescription, profile, useSavedResume } = req.body ?? {};
    const description = inputText(jobDescription, 40, 8000);
    const experience = inputText(profile, 30, 8000);
    if (!description || (useSavedResume !== true && !experience)) {
        return res.status(400).json({ message: "Enter a job description (40–8,000 characters) and provide your experience (30–8,000 characters) or use your saved resume." });
    }

    return respondWithFeedback(req, res, "jobMatch", async (userId) => {
        if (useSavedResume !== true) return { jobDescription: description, candidateExperience: experience };
        const saved = await Resume.findOne({ userId }).select("summary skills experience projects education -_id").lean();
        const evidence = Object.entries(saved ?? {})
            .map(([key, value]) => [key, Array.isArray(value) ? value.filter(Boolean).join("; ") : value])
            .filter(([, value]) => typeof value === "string" && value.trim())
            .map(([key, value]) => `${key}: ${value}`)
            .join("\n");
        if (!evidence) {
            throw new CoinError(404, "No resume experience is available. Paste your experience or analyze a resume first.");
        }
        return { jobDescription: description, candidateExperience: evidence.slice(0, 8000) };
    });
}

export function starCoach(req, res) {
    const { question, answer } = req.body ?? {};
    const interviewQuestion = inputText(question, 10, 500);
    const draft = inputText(answer, 30, 5000);
    if (!interviewQuestion || !draft) {
        return res.status(400).json({ message: "Enter a question (10–500 characters) and an answer (30–5,000 characters)." });
    }
    return respondWithFeedback(req, res, "starCoach", () => ({ interviewQuestion, answer: draft }));
}
