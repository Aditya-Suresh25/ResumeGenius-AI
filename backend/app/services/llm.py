from google import genai
from google.genai import types
from app.core.config import settings
from app.core.schemas import ResumeSchema
from fastapi import HTTPException
import logging
from pydantic import ValidationError

logger = logging.getLogger(__name__)

# Initialize the new Client
# Note: We don't configure the model globally anymore; we pass config per call.
client = genai.Client(api_key=settings.GEMINI_API_KEY)

SYSTEM_PROMPT = """
You are an expert Resume Writer and Technical Recruiter.
Your task is to analyze raw profile data (from LinkedIn/GitHub) and generate a structured, professional resume JSON.

CRITICAL RULES FOR CONTENT:
1. **Active Voice & Impact:** Use strong, past-tense action verbs (Architected, Engineered, Optimized, Deployed). Abhor passive voice.
2. **Professional Summary:** Must be "Project-Driven". Start with "Software Engineer with [Recency] experience...". Highlight 2-3 key projects/technical achievements immediately. NO adjectives like "passionate", "dedicated", "motivated".
3. **Technical Skills:** Group skills into clear categories as strings. Format: "Category: Skill1, Skill2".
   - Example: "Languages: Python, TypeScript, Go"
   - Example: "Frameworks: React, Next.js, FastAPI"
   - Example: "Tools: Docker, Kubernetes, AWS"
4. **Project Selection:** Select exactly the **TOP 4** most relevant projects based on technical complexity.
5. **Skill Sorting:** Within categories, put the most impressive/used tech first.

CRITICAL RULES FOR ACCURACY:
1. **TRUTH ONLY:** Do NOT invent metrics, percentages, revenue, or scale if not in input.
2. **No Hallucination:** Do NOT create job titles or companies.
3. **Inference:** You MAY infer technical skills based on repo languages and tools mentioned.
4. **Qualitative over Fake Quant:** If numbers are missing, focus on the functional scope.

Output MUST be valid JSON matching the schema.
"""

async def analyze_profiles(linkedin_data: str, github_data: str) -> ResumeSchema:
    prompt = f"""
    RAW LINKEDIN DATA:
    {linkedin_data}
    
    RAW GITHUB DATA:
    {github_data}
    
    Extract and synthesize the resume data in the required JSON format.
    """
    
    retries = 3
    for attempt in range(retries):
        try:
            # New SDK Async Call
            response = await client.aio.models.generate_content(
                model='gemini-2.5-flash',  # Updated to valid model version
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0.1,
                    top_k=40,
                    response_mime_type='application/json',
                    response_schema=ResumeSchema  # Pass Pydantic class directly for strict validation
                )
            )

            # Log raw response for debugging (optional)
            # logger.info(f"Gemini Response: {response.text}")
            
            # The new SDK automatically validates and parses the JSON into your Pydantic model
            # Access it via response.parsed
            if not response.parsed:
                raise ValueError("Empty response or failed parsing from Gemini")

            return response.parsed

        except (ValidationError, ValueError) as e:
            logger.error(f"Validation/Parsing Error (Attempt {attempt+1}): {e}")
            if attempt == retries - 1:
                raise HTTPException(status_code=500, detail=f"LLM structure failed: {str(e)}")
        except Exception as e:
            logger.error(f"GenAI API Error (Attempt {attempt+1}): {e}")
            if attempt == retries - 1:
                raise HTTPException(status_code=500, detail=f"LLM generation failed: {str(e)}")
    
    raise HTTPException(status_code=500, detail="LLM generation failed after retries")