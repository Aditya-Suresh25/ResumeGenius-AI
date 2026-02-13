from typing import List, Optional
from pydantic import BaseModel, HttpUrl, EmailStr

# --- Input Models ---
class AnalyzeRequest(BaseModel):
    linkedin_url: Optional[HttpUrl] = None
    github_url: Optional[HttpUrl] = None

# --- Output Models (Resume Structure) ---
class PersonalInfo(BaseModel):
    full_name: str
    email: Optional[EmailStr]
    phone: Optional[str]
    linkedin: Optional[str]
    github: Optional[str]
    portfolio: Optional[str] = None

class ExperienceItem(BaseModel):
    company: str
    role: str
    duration: str
    location: Optional[str] = None
    bullets: List[str]

class ProjectItem(BaseModel):
    name: str
    description: str
    technologies: List[str]
    link: Optional[str] = None

class EducationItem(BaseModel):
    institution: str
    degree: str
    duration: str
    details: Optional[List[str]] = None

class ResumeSchema(BaseModel):
    personal_info: PersonalInfo
    summary: str
    experience: List[ExperienceItem]
    projects: List[ProjectItem]
    education: List[EducationItem]
    skills: List[str]
