# ResumeGenius AI

## Architecture
- **Frontend:** Next.js (App Router), Tailwind CSS
- **Backend:** FastAPI, Python, WeasyPrint
- **LLM:** Gemini 2.5 Flash

## Setup Instructions

### Backend
1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Create virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
   *Note: On Windows, WeasyPrint requires the GTK3 runtime. Download and install it from [GitHub](https://github.com/tschoonj/GTK-for-Windows-Runtime-Environment-Installer/releases) (Select the latest `gtk3-runtime-x.x.x-x-x-x-ts-win64.exe`). Restart your terminal after installation.*
3. Set Environment Variables:
   - Create `.env` in `backend/`
   - Add: `GEMINI_API_KEY=your_key_here`
4. Run Server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   Swagger docs at: `http://localhost:8000/docs`

### Frontend
1. Navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run Development Server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`

## Features
- **Analyze:** Mocked scraping + Gemini 2.5 Flash extraction.
- **Generate:** HTML -> PDF via WeasyPrint.
