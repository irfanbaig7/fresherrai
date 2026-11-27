import llm from "../config/llm.js";
import summaryPrompt from "../prompts/summaryPrompt.js";

export async function summaryAgent(data) {
    const response = await llm(summaryPrompt(data));
    return JSON.parse(response.content);
}
