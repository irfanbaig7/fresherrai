import { z } from "zod";

const text = z.string().trim().min(1).max(5000);
const notes = z.array(text).max(8);
const quote = z.string().trim().min(2).max(800).nullable();
const status = z.object({ status: z.literal("unassessable"), reason: text });
const component = z.object({ rating: z.number().int().min(0).max(4), reason: text, evidence: quote });

const star = z.object({
    status: z.literal("assessed"),
    components: z.object({ situation: component, task: component, action: component, result: component }),
    summary: text,
    strengths: notes,
    weaknesses: notes,
    rewrite: z.array(z.object({ sentence: text.max(260), evidence: quote })).min(1).max(6),
    followUps: notes.length(3),
});

const weights = { technical: 50, experience: 25, preferred: 15, education: 10 };
const credit = { matched: 1, partial: 0.5, missing: 0, unverified: 0 };
const job = z.object({
    status: z.literal("assessed"),
    requirements: z.array(z.object({
        category: z.enum(["technical", "experience", "preferred", "education"]),
        requirement: quote,
        status: z.enum(["matched", "partial", "missing", "unverified"]),
        evidence: quote,
        reason: text,
    })).min(1).max(40),
    summary: text,
    plan: z.array(z.object({ requirement: text, action: text })).max(8),
    recommendation: z.object({ decision: z.enum(["apply", "apply-with-gaps", "build-first"]), reason: text }),
});

function normalize(value) {
    return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function inSource(excerpt, source) {
    return excerpt && normalize(source).includes(normalize(excerpt));
}

export function validatePrepFeedback(tool, raw, input) {
    const value = z.discriminatedUnion("status", [status, tool === "starCoach" ? star : job]).parse(raw);
    if (value.status === "unassessable") return value;

    if (tool === "starCoach") {
        const numbers = /\d+(?:[.,]\d+)*(?:\s*%)?/g;
        const rewrite = value.rewrite.map(({ sentence, evidence }) => {
            const suppliedNumbers = new Set(evidence?.match(numbers)?.map(number => number.replace(/\s/g, "")));
            if (!inSource(evidence, input.answer) ||
                (sentence.match(numbers) ?? []).some(number => !suppliedNumbers.has(number.replace(/\s/g, ""))) ||
                /(?:^|[\s(])\[(?:[A-Z]|\d+)\](?=$|[\s.,)%])/.test(sentence) ||
                /\[(?:insert|add|your|metric|percentage|number)\b[^\]\n]*\]|\b(?:placeholder|insert metric)\b/i.test(sentence)) {
                throw new Error("Ungrounded STAR rewrite");
            }
            return sentence;
        }).join(" ");
        if (new Set(value.followUps.map(normalize)).size !== 3) {
            throw new Error("Invalid or unsupported STAR rewrite");
        }
        const components = Object.fromEntries(Object.entries(value.components).map(([key, part]) => {
            if (part.rating > 0 && !inSource(part.evidence, input.answer)) throw new Error("Ungrounded STAR score");
            return [key, { score: Math.round(part.rating * 25 / 4), reason: part.reason, evidence: part.evidence }];
        }));
        return { ...value, rewrite, components, score: Object.values(components).reduce((sum, part) => sum + part.score, 0) };
    }

    const seen = new Set();
    const requirements = value.requirements.map(requirement => {
        if (!inSource(requirement.requirement, input.jobDescription)) throw new Error("Requirement is not in the job description");
        const key = normalize(requirement.requirement);
        if (seen.has(key)) throw new Error("Duplicate job requirement");
        seen.add(key);
        const grounded = inSource(requirement.evidence, input.candidateExperience);
        const wrongLanguage = ["javascript", "typescript"].some(language =>
            new RegExp("\\b" + language + "\\b", "i").test(requirement.requirement) &&
            !new RegExp("\\b" + language + "\\b", "i").test(requirement.evidence ?? ""));
        const personalEvidence = requirement.category === "experience" &&
            /\b(?:personal|side|portfolio|school|university|class|solo) project\b/i.test(requirement.evidence ?? "") &&
            !/\b(?:internship|employed|worked at|professional experience|client)\b/i.test(requirement.evidence ?? "");
        if ((requirement.status === "matched" || requirement.status === "partial" || requirement.status === "missing") && (!grounded || wrongLanguage || personalEvidence)) {
            return { ...requirement, status: "unverified", evidence: null, reason: "The provided experience does not verify this requirement." };
        }
        return { ...requirement, evidence: grounded ? requirement.evidence : null };
    });
    const categories = Object.entries(weights).flatMap(([category, weight]) => {
        const items = requirements.filter(item => item.category === category);
        if (!items.length) return [];
        return [{ category, weight, score: items.reduce((total, item) => total + credit[item.status], 0) * 100 / items.length }];
    });
    const totalWeight = categories.reduce((total, item) => total + item.weight, 0);
    const breakdown = categories.map(item => ({ ...item, weight: item.weight * 100 / totalWeight }));
    const score = Math.round(breakdown.reduce((total, item) => total + item.weight * item.score / 100, 0));
    const gaps = new Map(requirements.filter(item => item.status !== "matched").map(item => [normalize(item.requirement), item]));
    const plan = value.plan.filter(item => gaps.has(normalize(item.requirement))).sort((a, b) =>
        Number(gaps.get(normalize(a.requirement)).category === "preferred") - Number(gaps.get(normalize(b.requirement)).category === "preferred"));
    const changed = requirements.some((requirement, index) => requirement.status !== value.requirements[index].status);
    const mandatory = requirements.filter(item => item.category !== "preferred");
    const summary = changed
        ? `${mandatory.filter(item => item.status === "matched").length} of ${mandatory.length} mandatory requirements are supported by the provided experience.`
        : value.summary;
    const recommendation = changed
        ? { decision: "apply-with-gaps", reason: "Verify the requirements with missing evidence before relying on the match. Apply if you can substantiate the mandatory qualifications." }
        : value.recommendation;
    return { ...value, requirements, plan, breakdown, score, summary, recommendation };
}
