from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

from routers import generate, whatsapp, clinic

app = FastAPI(
    title="Sehat AI API",
    description="AI health assistant backend for Afghanistan — Pashto + Dari",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(generate.router, prefix="/api", tags=["AI"])
app.include_router(whatsapp.router, prefix="/whatsapp", tags=["WhatsApp"])
app.include_router(clinic.router, prefix="/api", tags=["Clinics"])

@app.get("/")
def root():
    return {"status": "Sehat AI is running", "languages": ["Pashto", "Dari"]}

@app.get("/health")
def health():
    return {"status": "ok"}
