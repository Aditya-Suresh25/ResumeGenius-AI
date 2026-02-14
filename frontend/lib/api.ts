import axios from 'axios';
import { ResumeSchema } from './types';

const API_base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
    baseURL: API_base,
});

export async function analyzeProfiles(
    githubUrl: string,
    manualExperience: any[] = [],
    manualEducation: any[] = [],
    manualHighlights: string[] = [],
    isStudent: boolean = false,
    linkedinUrl: string | null = null,
    email: string | null = null,
    phone: string | null = null
): Promise<ResumeSchema> {
    const response = await api.post<ResumeSchema>('/analyze', {
        github_url: githubUrl || null,
        manual_experience: manualExperience,
        manual_education: manualEducation,
        manual_highlights: manualHighlights,
        is_student: isStudent,
        linkedin_url: linkedinUrl || null,
        email: email || null,
        phone: phone || null
    });
    return response.data;
};

export const generatePdf = async (resumeData: ResumeSchema): Promise<Blob> => {
    const response = await api.post('/generate_pdf', resumeData, {
        responseType: 'blob',
    });
    return response.data;
};
