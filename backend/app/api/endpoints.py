from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import Response
from app.core.schemas import AnalyzeRequest, ResumeSchema
from app.services.llm import analyze_profiles
from app.services.pdf import generate_resume_pdf
from app.services.github import fetch_github_data
from app.core.config import settings

router = APIRouter()

# Mock Data for initial testing (since we don't have real scrapers yet)
MOCK_LINKEDIN = "Name: John Doe. Senior Dev at Tech Corp. Skills: Python, AWS, React."
MOCK_GITHUB = "Top Repo: resume-gen-ai using Python, FastAPI."

@router.post("/analyze", response_model=ResumeSchema)
async def analyze_profiles_endpoint(request: AnalyzeRequest):
    # TODO: Integrate real scraper here
    # For now, pass mock data + URLs to LLM context
    
    
    # In a real app, 'scraper_service.fetch(url)' would return the data
    # We use MOCK data for LinkedIn because we don't have a scraper yet.
    raw_linkedin = ""
    if request.linkedin_url:
        raw_linkedin = f"Simulated scrape of {request.linkedin_url}: {MOCK_LINKEDIN}"
    else:
        print("No LinkedIn URL provided. Skipping mock data.")
    
    raw_github = ""
    if settings.USE_REAL_GITHUB and request.github_url:
        print(f"Fetching REAL GitHub data for: {request.github_url}")
        raw_github = await fetch_github_data(str(request.github_url))
        print(f"GitHub Data Length: {len(raw_github)} chars")
    elif request.github_url:
        print("Using MOCK GitHub data (Feature Flag disabled)")
        raw_github = f"Simulated scrape of {request.github_url}: {MOCK_GITHUB}"

    print(f"Sending to LLM -> LinkedIn: {len(raw_linkedin)} chars, GitHub: {len(raw_github)} chars")
    
    resume_schema = await analyze_profiles(raw_linkedin, raw_github)
    return resume_schema

@router.post("/generate_pdf")
async def generate_pdf_endpoint(resume_data: ResumeSchema):
    try:
        pdf_bytes = generate_resume_pdf(resume_data)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=resume.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF Generation failed: {str(e)}")
