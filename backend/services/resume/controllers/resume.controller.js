import { checkCoins, CoinError, saveWithCoins } from "../../../shared/coins.js";
import { resumeAgent } from "../agents/resume.agent.js";
import extractText from "../config/pdf.js";
import Resume from "../models/resume.model.js";

const COST = 10;
const TEXT_FIELDS = ["name", "email", "phone", "summary", "suggestedRole"];
const LIST_FIELDS = ["skills", "projects", "education", "experience", "strengths", "weaknesses", "missingSkills", "recommendations"];

export async function uploadResume(req, res) {
    if (!req.file) return res.status(400).json({ message: "Choose a PDF resume first." });
    const userId = req.headers["x-user-id"];
    try {
        await checkCoins(Resume.db, userId, COST);
        let extractedText;
        try {
            extractedText = (await extractText(req.file.buffer)).trim();
        } catch {
            return res.status(422).json({ message: "This PDF could not be read. Try exporting an unlocked PDF." });
        }
        if (!extractedText.replace(/--\s*\d+ of \d+\s*--/g, "").trim()) {
            return res.status(422).json({ message: "No selectable text was found. Upload a text-based PDF instead of a scan." });
        }

        const analysis = JSON.parse(await resumeAgent(extractedText.slice(0, 30000)));
        if (!Number.isFinite(analysis?.score) || !Array.isArray(analysis.skills)) {
            throw new Error("Incomplete resume analysis");
        }
        const content = { extractedText, score: Math.max(0, Math.min(100, Math.round(analysis.score))) };
        for (const field of TEXT_FIELDS) content[field] = typeof analysis[field] === "string" ? analysis[field] : "";
        for (const field of LIST_FIELDS) content[field] = Array.isArray(analysis[field]) ? analysis[field].filter(value => typeof value === "string") : [];

        const result = await saveWithCoins(Resume.db, req, COST, (session) => Resume.findOneAndUpdate(
            { userId }, { $set: content }, { upsert: true, returnDocument: "after", runValidators: true, session },
        ));
        return res.json({ success: true, ...result });
    } catch (error) {
        if (error instanceof CoinError) return res.status(error.status).json({ message: error.message });
        console.error("Resume analysis failed:", error.name, error.status ?? "");
        return res.status(503).json({ message: "Resume analysis could not finish. No coins were used. Please try again." });
    }
}

export async function getResume(req, res) {
    try {
        const data = await Resume.findOne({ userId: req.headers["x-user-id"] });
        return res.json({ success: true, data });
    } catch (error) {
        console.error("Could not load resume:", error.name);
        return res.status(503).json({ message: "Your saved resume could not be loaded." });
    }
}
