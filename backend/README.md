# Backend Module — PhishLens

FastAPI backend with score fusion logic, Supabase integration, and React dashboard.

## Setup

### Backend API
```bash
pip install -r requirements.txt
cp .env.example .env
uvicorn api.main:app --reload
```

### React Dashboard
```bash
cd dashboard
npm install
npm run dev
```

## API Endpoints
- `POST /analyze` — Submit URL + email text for analysis
- `GET /reports` — List all past analyses
- `GET /reports/{id}` — Get specific report

## Module Structure
- `api/` — FastAPI application
- `fusion/` — Score combination logic
- `dashboard/` — React frontend
- `db/` — Supabase schema and client
- `tests/` — Unit tests
