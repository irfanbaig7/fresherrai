import { checkCoins, CoinError, saveWithCoins } from "../../../shared/coins.js";
import { generatePrepFeedback } from "../agents/prep.agent.js";
import Resume from "../models/resume.model.js";

const COST = 10;
const resultFields = {
    jobMatch: { text: ["summary"], lists: ["matches", "gaps", "nextSteps"], requiredList: "nextSteps" },
    starCoach: { text: ["summary", "situation", "task", "action", "result", "rewrite"], lists: ["followUps"], requiredList: "followUps" },
};

function inputText(value, min, max) {
    const text = typeof value === "string" ? value.trim() : "";
    return text.length >= min && text.length <= max ? text : null;
}

function validateFeedback(tool, feedback) {
    const { text, lists, requiredList } = resultFields[tool];
    if (!Number.isInteger(feedback?.score) || feedback.score < 0 || feedback.score > 100) {
        throw new Error("Invalid AI score");
    }
    const result = { score: feedback.score };
    for (const key of text) {
        result[key] = inputText(feedback[key], 1, 5000);
        if (!result[key]) throw new Error("Missing AI feedback");
    }
    for (const key of lists) {
        const entries = feedback[key];
        if (!Array.isArray(entries) || entries.length > 8 ||
            entries.some((entry) => !inputText(entry, 1, 1200))) {
            throw new Error("Invalid AI feedback list");
        }
        result[key] = entries.map((entry) => entry.trim());
    }
    if (!result[requiredList].length) throw new Error("Missing AI suggestions");
    return result;
}

async function respondWithFeedback(req, res, tool, getInput) {
    const userId = req.headers["x-user-id"];
    try {
        const input = await getInput(userId);
        await checkCoins(Resume.db, userId, COST);
        const output = validateFeedback(tool, await generatePrepFeedback(tool, input));
        const result = await saveWithCoins(Resume.db, req, COST, () => output);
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
