import { ResumeSchema } from './types';

export const calculateResumeScore = (data: ResumeSchema | null): number => {
    if (!data) return 0;

    let score = 0;
    if (data.education.length > 0) score += 15;
    if (data.education.some(e => e.gpa || (e.coursework && e.coursework.length > 0))) score += 10;
    if (data.projects.length >= 3) score += 20;
    if (data.experience.length > 0) score += 20;
    if (data.skills.length > 0) score += 15;
    if (data.summary.length > 50 && data.summary.length < 500) score += 10;
    if (data.skills.some(s => s.includes(':'))) score += 10;

    return Math.min(100, score);
};

export const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (s >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
};
