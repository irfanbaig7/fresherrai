import { FiFileText, FiMap, FiMessageSquare, FiStar, FiTarget } from 'react-icons/fi'

export const preparationTools = [
    {
        title: 'Resume Builder', compactLabel: 'Resume Builder', to: '/resume', icon: FiFileText, tone: 'violet', group: 'resume',
        detail: 'Create a new resume or rebuild an outdated one using a structured, ATS-friendly template.',
        input: 'Your skills, projects, experience and education',
        output: 'A formatted resume you can preview and export as a PDF',
        action: 'Build a resume',
    },
    {
        title: 'Resume Analysis', compactLabel: 'Resume Score', to: '/scorer', icon: FiStar, tone: 'mint', group: 'resume',
        detail: 'Find out what your current resume does well and what to improve before applying.',
        input: 'Your existing resume as a PDF',
        output: 'An ATS score with strengths, gaps and suggested edits',
        action: 'Analyze a resume',
    },
    {
        title: 'Learning Roadmap', compactLabel: 'Roadmap', to: '/roadmap', icon: FiMap, tone: 'peach', group: 'planning',
        detail: 'Turn a target role into a study plan you can work through in order.',
        input: 'Target role, salary goal and an optional analyzed resume',
        output: 'Learning modules, time estimates and study resources',
        action: 'Plan what to learn',
    },
    {
        title: 'AI Job Match', compactLabel: 'Job Match', to: '/job-match', icon: FiTarget, tone: 'blue', group: 'planning',
        detail: 'See how your experience lines up with a specific job before you apply.',
        input: 'A job posting and your experience or analyzed resume',
        output: 'A match score, strengths to highlight and gaps to address',
        action: 'Check a job match',
    },
    {
        title: 'AI STAR Coach', compactLabel: 'STAR Coach', to: '/star-coach', icon: FiMessageSquare, tone: 'violet', group: 'practice',
        detail: 'Strengthen a behavioral answer using Situation, Task, Action, and Result.',
        input: 'A behavioral interview question and your draft answer',
        output: 'Feedback on each STAR step, a rewrite and follow-up questions',
        action: 'Improve an answer',
    },
]
