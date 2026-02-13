import axios from 'axios';
import { ResumeSchema } from './types';

const API_base = 'http://localhost:8000/api/v1';

export const analyzeProfiles = async (linkedinUrl: string, githubUrl?: string): Promise<ResumeSchema> => {
    const response = await axios.post(`${API_base}/analyze`, {
        linkedin_url: linkedinUrl || null,
        github_url: githubUrl || null,
    });
    return response.data;
};

export const generatePdf = async (resumeData: ResumeSchema): Promise<Blob> => {
    const response = await axios.post(`${API_base}/generate_pdf`, resumeData, {
        responseType: 'blob',
    });
    return response.data;
};
