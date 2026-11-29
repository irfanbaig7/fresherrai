import { FiFileText, FiMap, FiMessageSquare, FiStar, FiTarget } from 'react-icons/fi'

export const preparationTools = [
    {
        title: 'Resume Builder', compactLabel: 'Resume Builder', to: '/resume', icon: FiFileText,
        detail: 'Build and export a clean PDF resume.',
    },
    {
        title: 'Resume Analysis', compactLabel: 'Resume Score', to: '/scorer', icon: FiStar,
        detail: 'Score your resume and see what to improve.',
    },
    {
        title: 'Learning Roadmap', compactLabel: 'Roadmap', to: '/roadmap', icon: FiMap,
        detail: 'Get a study plan for your target role.',
    },
    {
        title: 'AI Job Match', compactLabel: 'Job Match', to: '/job-match', icon: FiTarget,
        detail: 'See how well your experience fits a job.',
    },
    {
        title: 'AI STAR Coach', compactLabel: 'STAR Coach', to: '/star-coach', icon: FiMessageSquare,
        detail: 'Turn a behavioral answer into a clearer story.',
    },
]
