import mongoose from "mongoose";


const feedbackSchema = new mongoose.Schema(
    {
        breakdown: [{ _id: false, criterion: String, weight: Number, score: Number, reason: String }],
        strengths: [String],
        gaps: [String],
        modelAnswer: String,
        modelCode: String,
        followUp: String,
        score: {
            type: Number,
            default: 0,
        },

        correctness: {
            type: Number,
            default: 0,
        },

        clarity: {
            type: Number,
            default: 0,
        },

        relevance: {
            type: Number,
            default: 0,
        },

        detail: {
            type: Number,
            default: 0,
        },

        efficiency: {
            type: Number,
            default: 0,
        },

        communication: {
            type: Number,
            default: 0,
        },

        problemSolving: {
            type: Number,
            default: 0,
        },

        creativity: {
            type: Number,
            default: 0,
        },

        feedback: {
            type: String,
            default: "",
        },

        improvements: {
            type: [String],
            default: [],
        },
    },
    { _id: false }
);

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true,
        },
        userAnswer: {
            type: String,
            default: "",
        },
        kind: { type: String, enum: ["theory", "coding", "design", "behavioral"] },
        concepts: [String],
        deadlineAt: Date,
        outcome: { type: String, enum: ["evaluation-pending", "evaluated", "skipped", "timed-out"] },
        code: { type: new mongoose.Schema({ language: String, source: String }, { _id: false }), default: undefined },

        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "easy",
        },

        timer: {
            type: Number,
            default: 60,
        },

        feedback: {
            type: feedbackSchema,
            default: () => ({}),
        },
    },
    { _id: false }
);

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true,
        },

        type: {
            type: String,
            enum: ["hr", "technical"],
            required: true,
        },

        role: {
            type: String,
            required: true,
        },
        experienceLevel: { type: String, enum: ["fresher", "mid", "senior"] },
        useResume: {
            type: Boolean,
            default: false,
        },

        currentQuestion: {
            type: Number,
            default: 0,
        },

        questions: {
            type: [questionSchema],
            default: [],
        },

        overallScore: {
            type: Number,
            default: 0,
        },

        strengths: {
            type: [String],
            default: [],
        },

        weaknesses: {
            type: [String],
            default: [],
        },

        recommendations: {
            type: [String],
            default: [],
        },

        summary: {
            type: String,
            default: "",
        },

        status: {
            type: String,
            enum: ["in-progress", "completed", "cancelled"],
            default: "in-progress",
        },
    },
    {
        timestamps: true,
        optimisticConcurrency: true,
    }
);

const Interview = mongoose.model("Interview" , interviewSchema)

export default Interview
