from xhtml2pdf import pisa
from jinja2 import Environment, FileSystemLoader
import os
import io
from app.core.schemas import ResumeSchema

TEMPLATE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "templates")
env = Environment(loader=FileSystemLoader(TEMPLATE_DIR))

def generate_resume_pdf(resume_data: ResumeSchema) -> bytes:
    template = env.get_template("resume.html")
    
    # Render HTML with data
    html_content = template.render(r=resume_data)
    
    # Create a buffer for the PDF
    pdf_buffer = io.BytesIO()
    
    # Convert HTML to PDF
    pisa_status = pisa.CreatePDF(
        src=html_content,
        dest=pdf_buffer
    )

    if pisa_status.err:
        raise Exception("PDF generation failed")
        
    return pdf_buffer.getvalue()
