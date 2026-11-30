import { z } from "zod";

export const rubrics = {
    theory: { "Technical accuracy": 40, Completeness: 25, Relevance: 20, Clarity: 15 },
    coding: { Correctness: 40, "Algorithm and efficiency": 25, "Edge-case handling": 20, "Code quality": 15 },
    design: { Architecture: 30, Scalability: 25, Reliability: 20, Security: 15, "Trade-offs": 10 },
    behavioral: { Situation: 25, Task: 25, Action: 25, Result: 25 },
};

const text = z.string().trim().min(1).max(2400);
const notes = z.array(text).max(6);
const kind = z.enum(["theory", "coding", "design", "behavioral"]);
const question = z.object({ question: text, kind, concepts: z.array(text).min(1).max(8) });
const assessment = z.object({
    breakdown: z.record(z.string(), z.object({ rating: z.number().int().min(0).max(4), reason: text })),
    strengths: notes,
    gaps: notes,
    modelAnswer: z.string().trim().max(2400),
    modelCode: z.string().max(12000).nullable(),
    followUp: z.union([text, z.array(text).min(1).max(3)]).transform(value => typeof value === "string" ? value : value[0]),
});

export const codeInput = z.object({
    language: z.enum(["javascript", "python", "java", "cpp"]),
    source: z.string().min(1).max(16000).refine(value => value.trim().length > 0),
});

export function validateQuestions(raw, type) {
    const { questions } = z.object({ questions: z.array(question).length(6) }).parse(raw);
    const unique = new Set(questions.map(item => item.question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "")));
    if (unique.size !== 6) throw new Error("Interview questions include duplicates.");
    if (questions.some(item => (item.kind === "behavioral") !== (type === "hr"))) {
        throw new Error("Interview question kinds do not match the selected type.");
    }

    return questions.map((item, index) => ({
        ...item,
        difficulty: index < 2 ? "easy" : index < 4 ? "medium" : "hard",
        timer: item.kind === "coding" || item.kind === "design" ? 180 : 120,
    }));
}

export function gradeAnswer(raw, kind) {
    const result = assessment.parse(raw);
    if (!result.modelAnswer && (kind !== "coding" || !result.modelCode?.trim())) throw new Error("Missing model solution");
    const rubric = rubrics[kind];
    if (Object.keys(result.breakdown).length !== Object.keys(rubric).length) throw new Error("Unexpected score criteria");
    const breakdown = Object.entries(rubric).map(([criterion, weight]) => {
        const rating = result.breakdown[criterion];
        if (!rating) throw new Error("Missing score criterion");
        return { criterion, weight, score: rating.rating * weight / 4, reason: rating.reason };
    });

    return {
        ...result,
        modelCode: kind === "coding" ? result.modelCode : null,
        breakdown,
        score: Math.round(breakdown.reduce((sum, item) => sum + item.score, 0)),
        feedback: result.gaps[0] ?? result.strengths[0] ?? "See the score breakdown for details.",
        improvements: result.gaps,
    };
}

export function summarizeQuestions(questions) {
    const assessed = questions.filter(item => item.outcome === "evaluated");
    const needsPractice = [...assessed].sort((a, b) => a.feedback.score - b.feedback.score);
    return {
        overallScore: Math.round(assessed.reduce((sum, item) => sum + item.feedback.score, 0) / Math.max(1, questions.length)),
        strengths: [...new Set(assessed.flatMap(item => item.feedback.strengths ?? []))].slice(0, 5),
        weaknesses: [...new Set(needsPractice.flatMap(item => item.feedback.gaps ?? []))].slice(0, 5),
        recommendations: needsPractice.filter(item => item.feedback.gaps?.length).slice(0, 4)
            .map(item => "Revisit " + item.question + " Focus on: " + item.feedback.gaps[0]),
        summary: assessed.length + " of " + questions.length + " questions evaluated. Unanswered questions contribute zero to the overall score.",
    };
}
