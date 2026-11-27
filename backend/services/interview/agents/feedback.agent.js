import llm from "../config/llm.js";
import feedbackPrompt from "../prompts/feedbackPrompt.js";

export async function feedbackAgent(data) {
    const response = await llm(feedbackPrompt(data));
    return JSON.parse(response.content);
}
