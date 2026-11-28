# CivicSaathi — Voice-First Public Grievance & Municipal Infrastructure Platform

CivicSaathi is a full-stack, multilingual civic grievance reporting and municipal workflow platform. Citizens can dictate or type infrastructure issues in **English**, **తెలుగు (Telugu)**, or **हिन्दी (Hindi)**, verify structured location and department details, and track live resolution progress—while municipal officers manage, cluster, map, and resolve complaints through the Officer Console.

---

## Key Features

### Citizen Experience
- **Landing Page (`/`)**: Overview of the 4-step workflow, supported civic infrastructure categories (Road Damage, Streetlight Issues, Garbage Collection, Drainage Problems, Water Leakage), and live metrics synchronized from the SQLite database.
- **Voice-First Grievance Portal (`/report`)**:
  - Multilingual interface switcher (`English`, `తెలుగు`, `हिन्दी`) with smooth pill transitions.
  - Browser Speech Recognition (`SpeechRecognition` / `webkitSpeechRecognition`) voice capture with animated waveform and live timer, paired with a manual text & photo attachment fallback.
  - Automated complaint categorization, urgency scoring, department routing, and follow-up prompting (`"Could you tell us the street name or a nearby landmark?"`) when location information is missing.
- **Registration Confirmation (`/confirmation/:id`)**: Permanent Reference ID (`CIV-YYYY-NNNNN`) with one-click copy and direct tracking navigation.
- **Complaint Tracking (`/track` & `/track/:id`)**:
  - Lookup by Complaint ID plus quick-select chips for recent database records.
  - Urgency-accented summary card and scroll-linked 5-stage progress timeline (`Complaint Submitted` → `AI Categorized` → `Forwarded to Department` → `Work in Progress` → `Resolved`) with an active stage pulse indicator.

### Municipal Officer Console (`/authority`)
- **Authenticated Officer Access**: JWT-secured sign-in via `/api/v1/auth/login`.
- **Overview & Analytics (`/authority`, `/authority/analytics`)**: Live status counts and interactive Recharts visualizations (Complaints by Category, Intake & Resolution Trends, Resolution Status, Complaints by Location).
- **Complaint Management (`/authority/complaints`, `/authority/complaints/:id`)**: Searchable, filterable, paginated register with a slide-over inspector panel and dedicated detail view for updating departments, status transitions, resolution notes, and photo evidence.
- **Duplicate Issue Clustering**: Automatically links nearby related complaints into `GRP-YYYY-NNN` clusters without deleting individual citizen submissions.
- **Geospatial Map View (`/authority/map`)**: Interactive Leaflet + OpenStreetMap map with priority-coded markers, category/priority filters, and location popups.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lenis, React Router v7, Lucide React, Recharts, Leaflet
- **Backend**: Python, FastAPI, Uvicorn, SQLAlchemy 2, SQLite (`backend/civicsaathi.db`), Pydantic Settings, PyJWT, optional `google-genai`

---

## Project Structure

```text
CivicSaati/
├── backend/
│   ├── app/
│   │   ├── config.py        # Environment settings (DB, JWT, AI provider, officer credentials)
│   │   ├── database.py      # SQLAlchemy engine & session management
│   │   ├── main.py          # FastAPI routes & startup seeding
│   │   ├── models.py        # SQLAlchemy ORM tables
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── services.py      # Triage rules, Gemini integration, clustering & serialization
│   ├── tests/
│   │   └── test_api.py      # FastAPI TestClient integration tests
│   ├── .env.example         # Sample backend environment file
│   └── requirements.txt     # Python dependencies
├── src/
│   ├── api/client.ts        # Typed REST client for FastAPI backend
│   ├── components/          # Reusable UI, Charts, Timeline, Map, VoiceRecorder, Layout
│   ├── context/             # Global CivicContext (complaints, language, auth, metrics)
│   ├── data/translations.ts # English, Telugu, and Hindi UI copy
│   ├── pages/               # Citizen & Officer Console pages
│   ├── types/complaint.ts   # Shared TypeScript interfaces & department maps
│   ├── App.tsx              # Router & Lenis smooth scroll setup
│   └── main.tsx             # React entry point
├── API_CONTRACT.md          # REST API specification
├── index.html               # Google Fonts (Plus Jakarta Sans & JetBrains Mono)
├── package.json             # Frontend scripts & dependencies
└── tailwind.config.js       # Civic color tokens, shadows & typography config
```

---

## Prerequisites

- **Node.js** `v20+` (verified on `v22.14.0`) and **npm**
- **Python** `3.11+` and `pip`

---

## Getting Started (Run Locally)

You will run the **FastAPI backend** and the **Vite frontend** in two terminals.

### 1. Start the Backend Server

Open a terminal in the project root (`e:\CivicSaati`):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

> **macOS / Linux:** activate the virtual environment with `source .venv/bin/activate` and copy with `cp .env.example .env`.

- The API runs at **`http://localhost:8000`**
- Interactive Swagger documentation is available at **`http://localhost:8000/docs`**
- On startup, SQLite initializes `backend/civicsaathi.db` automatically with department definitions, default accounts, and an initial municipal record.

### 2. Start the Frontend Development Server

Open a second terminal in the project root (`e:\CivicSaati`):

```powershell
npm install
npm run dev
```

- Open the URL printed by Vite (typically **`http://localhost:5173`**).
- If your backend runs on a non-default URL or port, create a `.env.local` file in the root directory:
  ```env
  VITE_API_BASE_URL=http://localhost:8000/api/v1
  ```

---

## Officer Console Sign-In

To access `/authority`, `/authority/complaints`, `/authority/map`, or `/authority/analytics`, sign in with the officer credentials configured in `backend/.env` (or defaults in `backend/app/config.py`):

- **Email:** `officer@civicsaathi.gov.in`
- **Password:** `CivicSaathi@2026`

*(You can override `OFFICER_EMAIL`, `OFFICER_PASSWORD`, and `JWT_SECRET` inside `backend/.env` before starting Uvicorn.)*

---

## Environment Variables (`backend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `APP_ENV` | `development` | Application environment |
| `DATABASE_URL` | `sqlite:///./civicsaathi.db` | SQLAlchemy database connection URL |
| `JWT_SECRET` | `civicsaathi-local-signing-key-change-in-production` | HS256 JWT signing secret |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontend origins |
| `AI_PROVIDER` | `local` | `local` for rule-based extraction or `gemini` for Gemini API |
| `GEMINI_API_KEY` | *(empty)* | Optional Google Gemini API key (server-side only) |
| `GEMINI_MODEL` | `gemini-3.5-flash` | Gemini model ID when `AI_PROVIDER=gemini` |
| `OFFICER_EMAIL` | `officer@civicsaathi.gov.in` | Seeded officer login email |
| `OFFICER_PASSWORD` | `CivicSaathi@2026` | Officer login password |
| `CITIZEN_EMAIL` | `citizen@civicsaathi.in` | Seeded citizen account email |

### Using Gemini AI Extraction (Optional)

By default, `AI_PROVIDER=local` runs deterministic keyword/regex triage with zero external API keys required. To enable Gemini structured extraction:
1. Set `AI_PROVIDER=gemini` and add your `GEMINI_API_KEY` in `backend/.env`.
2. Restart the Uvicorn server. If the Gemini call fails or returns invalid output, the backend safely falls back to `local-rules`.

---

## Testing & Production Build

### Run Backend Tests
```powershell
cd backend
python -m pytest -q
```

### Type-Check & Build Frontend
```powershell
npm run build
```

### Preview Production Frontend Bundle
```powershell
npm run preview
```

---
## App Screenshots
<img width="1894" height="1198" alt="image" src="https://github.com/user-attachments/assets/f0a4afd0-d970-4476-a7f7-9f63ad577866" />
<img width="1894" height="1198" alt="image" src="https://github.com/user-attachments/assets/8dd9d661-0ef7-483c-9a79-dcf3c1a0fb9e" />
<img width="1915" height="1197" alt="image" src="https://github.com/user-attachments/assets/b6fe4eb5-1f46-404a-9319-5687c92f510d" />




## Troubleshooting

- **Frontend shows "No complaint found" or cannot analyze complaints**: Ensure `uvicorn app.main:app --reload` is running on port `8000` and `CORS_ORIGINS` in `backend/.env` includes your frontend URL (`http://localhost:5173`).
- **Voice dictation unavailable**: Browser speech capture relies on the Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), supported in Chromium-based browsers (Chrome, Edge) with microphone permissions granted. Text input works in all browsers.
- **OpenStreetMap tiles not loading offline**: The Map View automatically remains interactive using saved complaint coordinates and the side location selector even if external map tiles are blocked.
