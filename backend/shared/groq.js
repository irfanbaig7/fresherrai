const PRIMARY_MODEL = "openai/gpt-oss-20b";
const SECONDARY_MODEL = "openai/gpt-oss-120b";

export function jsonGenerator(createModel) {
    const names = [...new Set([process.env.GROQ_MODEL || PRIMARY_MODEL, PRIMARY_MODEL, SECONDARY_MODEL])];
    const models = names.map(createModel);

    return async (messages, validate) => {
        for (let i = 0; i < models.length; i++) {
            try {
                const response = await models[i].invoke(messages, { response_format: { type: "json_object" } });
                if (typeof response.content !== "string" || !response.content.trim()) {
                    throw new SyntaxError("Empty AI response");
                }
                // Retry malformed or truncated JSON on the next available model.
                const parsed = JSON.parse(response.content);
                if (validate) {
                    try {
                        return validate(parsed);
                    } catch (error) {
                        if (i === models.length - 1) throw error;
                        continue;
                    }
                }
                return response;
            } catch (error) {
                const canFallback = error.status === 404 || error.status === 429 || error.status >= 500 ||
                    error.name === "APIConnectionTimeoutError" || error instanceof SyntaxError;
                if (!canFallback || i === models.length - 1) throw error;
            }
        }
    };
}
