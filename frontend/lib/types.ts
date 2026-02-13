export interface ExperienceItem {
    company: string;
    role: string;
    duration: string;
    location?: string;
    bullets: string[];
}

export interface ProjectItem {
    name: string;
    description: string;
    technologies: string[];
    link?: string;
}

export interface EducationItem {
    institution: string;
    degree: string;
    duration: string;
    details?: string[];
}

export interface ResumeSchema {
    personal_info: {
        full_name: string;
        email?: string;
        phone?: string;
        linkedin?: string;
        github?: string;
        portfolio?: string;
    };
    summary: string;
    experience: ExperienceItem[];
    projects: ProjectItem[];
    education: EducationItem[];
    skills: string[];
}
