import { FiFileText, FiMap, FiMessageSquare, FiStar, FiTarget } from 'react-icons/fi'

export const preparationTools = [
    { title: 'Resume Builder', compactLabel: 'Resume Builder', detail: 'Create a polished PDF resume.', to: '/resume', icon: FiFileText, tone: 'violet' },
    { title: 'Resume Analysis', compactLabel: 'Resume Score', detail: 'Get an ATS score and feedback.', to: '/scorer', icon: FiStar, tone: 'mint' },
    { title: 'Learning Roadmap', compactLabel: 'Roadmap', detail: 'Plan what to learn for your role.', to: '/roadmap', icon: FiMap, tone: 'peach' },
    { title: 'AI Job Match', compactLabel: 'Job Match', detail: 'Compare your experience with a job posting.', to: '/job-match', icon: FiTarget, tone: 'blue' },
    { title: 'AI STAR Coach', compactLabel: 'STAR Coach', detail: 'Get feedback and a rewrite for an interview answer.', to: '/star-coach', icon: FiMessageSquare, tone: 'violet' },
]
