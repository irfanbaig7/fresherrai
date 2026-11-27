
import { ChatGroq } from "@langchain/groq"
import "dotenv/config"
import { jsonGenerator } from "../../../shared/groq.js"

export default jsonGenerator((model) => new ChatGroq({
    model,
    reasoningEffort: model.startsWith("openai/gpt-oss-") ? "low" : undefined,
    temperature: 0.2,
    maxTokens: 2300,
    timeout: 20000,
    maxRetries: 0,
}))
