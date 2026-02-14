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
    gpa?: string;
    coursework?: string[];
    honors?: string[];
}

export interface ResumeSchema {
    personal_info: {
        full_name: string;
        email?: string;
        phone?: string;
        github?: string;
        portfolio?: string;
    };
    summary: string;
    highlights?: string[];
    experience: ExperienceItem[];
    projects: ProjectItem[];
    education: EducationItem[];
    skills: string[];
    is_student?: boolean;
}
