import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import llm from "../configs/llm.js";
import searchVideo from "../configs/youtube.js";

async function findArticles(modules) {
    try {
        const response = await llm([
            new SystemMessage(
                'Find an official documentation link or a reputable learning article for each module. ' +
                'Keep the module titles unchanged and omit links you are unsure about. ' +
                'Return a JSON object with a "resources" array of objects with "title" and "article" strings.'
            ),
            new HumanMessage(JSON.stringify(modules.map(({ title }) => title))),
        ]);

        const articles = new Map();
        const { resources } = JSON.parse(response.content);
        if (!Array.isArray(resources)) return articles;

        for (const item of resources) {
            if (typeof item?.title !== "string" || typeof item.article !== "string") continue;
            const url = URL.parse(item.article.trim());
            if (url && (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
                articles.set(item.title.trim().toLowerCase(), url.href);
            }
        }
        return articles;
    } catch (error) {
        console.warn("Roadmap articles unavailable:", error.name, error.status ?? "");
        return new Map();
    }
}

export default async function resourceAgent(state) {
    const { roadmap } = state;
    if (!roadmap?.modules?.length) return state;

    const [articles, videos] = await Promise.all([
        findArticles(roadmap.modules),
        Promise.all(roadmap.modules.map(({ title }) => searchVideo(title))),
    ]);

    return {
        ...state,
        roadmap: {
            ...roadmap,
            modules: roadmap.modules.map((module, index) => ({
                ...module,
                youtube: videos[index]?.url ?? "",
                article: articles.get(module.title.trim().toLowerCase()) ?? "",
            })),
        },
    };
}
