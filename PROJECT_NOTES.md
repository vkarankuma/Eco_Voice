# EcoVoice project notes

## What is included

This folder is assembled from the uploaded Google AI Studio response. It contains the README, PostgreSQL schema, FastAPI backend, and React/Vite frontend source files.

## Verification status

- Python syntax compilation passed for the backend source files.
- `package.json` and `tsconfig.json` parse as valid JSON.
- A full frontend build has **not** been verified because `npm install` did not complete in the build environment.
- The backend has not been runtime-tested against a real Gemini API key or external OpenStreetMap services.

## Important prototype limitations

1. **No database connection yet.** `database/schema.sql` is a proposed schema, but `backend/main.py` currently stores activity, profiles, and conversation history in Python dictionaries. Data is lost when the backend restarts.
2. **No authentication.** The app uses the hardcoded demo user ID `demo-household-1`. Do not use it for real household accounts or sensitive data.
3. **Drop-off verification is not secure.** The activity API accepts `verified_drop_off` from a client request and awards more points. A production system must verify drop-offs server-side before awarding verified points. The current frontend sends only `self_reported`.
4. **Centre listings are not guaranteed to be authorized facilities.** OpenStreetMap community entries are labelled unverified; demo locations are placeholders. Confirm authorization directly with official CPCB or municipal sources before visiting.
5. **Privacy deletion is limited to in-memory data.** The API's deletion message says permanently, but there is no persistent database in this version. Do not interpret this as a production-grade data deletion workflow.

## Run locally on Windows PowerShell

### Backend terminal

```powershell
cd ecovoice\backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
uvicorn main:app --reload --port 8000
```

Put your Gemini key in `backend/.env` as `GEMINI_API_KEY=...`. Keep that file private and do not commit it.

### Frontend terminal

```powershell
cd ecovoice\frontend
npm install
npm run dev
```

Open `http://localhost:5173` in Chrome or Edge and allow microphone access. Keep both terminals running.
