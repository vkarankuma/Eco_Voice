# EcoVoice – Speak. Segregate. Sustain.

Voice-first multilingual AI waste segregation assistant for Indian households (English, Hindi, Telugu).

## Architecture
- **Frontend:** React + TypeScript + Tailwind CSS + Leaflet (OpenStreetMap) + Web Speech API (STT & TTS)
- **Backend:** Python + FastAPI + Google Gemini API (`google-genai`)
- **Security:** `GEMINI_API_KEY` stays strictly on the FastAPI backend (`backend/.env`). Never put API keys in `frontend/`.
- **Safety & Honesty:**
  - Gemini performs NLU extraction; disposal rules come strictly from the verified Indian waste knowledge base (`backend/knowledge_base.py`).
  - Sample collection centres are clearly labelled **DEMO DATA** and never presented as verified facilities.
  - Activity logs are explicitly marked **self-reported**.

## Windows Setup & Execution Commands

### Prerequisites
- Python 3.11+ (`python --version`)
- Node.js 20+ (`node --version`)
- Google Gemini API Key
- Chrome or Edge browser (recommended for Web Speech API `SpeechRecognition` & `speechSynthesis`)

### 1. Start the Backend (Command Prompt)
```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Open `backend\.env` in Notepad and set your real `GEMINI_API_KEY=...`, then run:
```bat
uvicorn main:app --reload --port 8000
```
*(If using PowerShell instead of Command Prompt, activate with `.\.venv\Scripts\Activate.ps1`.)*

### 2. Start the Frontend (New Terminal)
```bat
cd frontend
npm install
npm run dev
```

### 3. Open the App
Open `http://localhost:5173` in Chrome or Edge and allow microphone access when prompted.
