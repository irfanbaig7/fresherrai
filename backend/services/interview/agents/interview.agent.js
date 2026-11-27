import llm from "../config/llm.js";
import hrInterviewPrompt from "../prompts/hrInterviewPrompt.js";
import technicalInterviewPrompt from "../prompts/technicalInterviewPrompt.js";

export async function interviewAgent(data) {
    const prompt = data.type === "hr" ? hrInterviewPrompt(data) : technicalInterviewPrompt(data);
    const response = await llm(prompt + '\nWrap the array in a JSON object with one key: "questions".');
    const { questions } = JSON.parse(response.content);
    if (!Array.isArray(questions) || questions.length !== 6 || questions.some(({ question, difficulty, timer }) =>
        typeof question !== "string" || !question.trim() ||
        !["easy", "medium", "hard"].includes(difficulty) || !Number.isFinite(timer) || timer < 60
    )) {
        throw new Error("The interview model returned invalid questions.");
    }
    return questions.map(({ question, difficulty, timer }) => ({ question, difficulty, timer }));
}
