# Sehat AI — صحت

AI health assistant for Afghanistan · Pashto + Dari · Android + WhatsApp

## Final Goal
A mobile-first AI health assistant serving Afghan communities in Pashto and Dari,
accessible via Android app and WhatsApp — powered by the Qehwa Pashto LLM.

## Project Structure
sehat-UI/
├── backend/        # FastAPI Python backend
│   ├── main.py
│   ├── routers/    # generate, whatsapp, clinic
│   ├── services/   # qehwa, safety, language
│   ├── models/     # database
│   └── prompts/    # health library
└── mobile/         # React Native (Expo) Android app
    ├── App.jsx
    └── src/
        ├── screens/    # Home, Chat, Symptoms, Clinics, Emergency
        ├── components/ # ChatBubble, VoiceButton, etc
        ├── services/   # api.js, offline.js
        └── locales/    # pashto.js, dari.js

## Tech Stack
| Layer      | Technology              |
|------------|-------------------------|
| AI Model   | Groq Llama3-8B (Free Tier)|
| Backend    | FastAPI + Python        |
| Mobile     | React Native + Expo     |
| Safety     | Groq API (Free Tier)    |
| Fallback   | Google Gemini API       |
| Database   | SQLite (dev) / PostgreSQL (prod) |
| WhatsApp   | Meta Cloud API          |
| Voice/STT  | OpenAI Whisper          |
| Maps       | OpenStreetMap           |

## Environment Variables
HF_TOKEN=hf_...
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=AIza...
WHATSAPP_TOKEN=...
WHATSAPP_VERIFY_TOKEN=sehatai_verify_123
DATABASE_URL=sqlite:///./sehatai.db

## Build Phases

### Phase 1 — Backend + AI Core (Weeks 1-3) ✅ IN PROGRESS
- [x] FastAPI project structure
- [x] Qehwa proxy (sehat_proxy.py)
- [x] Language detection
- [x] Medical safety filter (Claude API)
- [x] Health prompt library
- [x] SQLite database models
- [ ] Confirm Qehwa end-to-end response

### Phase 2 — WhatsApp Bot (Weeks 3-5)
- [ ] WhatsApp Business API registration (Meta)
- [ ] Webhook receiver
- [ ] Voice note transcription (Whisper)
- [ ] Quick-reply button templates
- [ ] Emergency keyword escalation

### Phase 3 — Android Mobile App (Weeks 5-9)
- [ ] Expo project running on phone via Expo Go
- [ ] RTL UI (Pashto + Dari)
- [ ] Chat screen connected to backend
- [ ] Symptom checker flow
- [ ] Offline mode (SQLite cache)
- [ ] Voice input/output
- [ ] Clinic locator (GPS + OpenStreetMap)

### Phase 4 — Launch (Weeks 9-12)
- [ ] Deploy backend (Railway / Render)
- [ ] Pilot with CHWs in one province
- [ ] Fine-tune Qehwa on Afghan dialect
- [ ] Add Dari language model
- [ ] Publish to Google Play

## Current Status
- Backend: files created, installing dependencies
- Mobile: files created, not yet started
- Qehwa connection: proxy built, not yet tested end-to-end

## Quick Start

### Backend
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

### Mobile
cd mobile
npm install
npx expo start
