from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal, Optional

from services.generation import backend_availability, complete_health_reply

router = APIRouter()


class GenerateRequest(BaseModel):
    message: str
    mode: str = "health"
    language: Optional[str] = None
    backend: Literal["auto", "groq", "gemini", "openai_compat"] = Field(
        default="auto",
        description="auto = OpenAI-compat (if set) then Groq then Gemini; or force one backend.",
    )


class GenerateResponse(BaseModel):
    response: str
    language: str
    safe: bool
    model: str
    backend: str


@router.get("/llm/backends")
def list_llm_backends():
    """Which backends are configured (no API keys exposed). Use when comparing models."""
    return backend_availability()


@router.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    try:
        data = await complete_health_reply(
            req.message,
            req.mode,
            req.language,
            backend=req.backend,
        )
        return GenerateResponse(**data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
