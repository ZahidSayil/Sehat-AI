"""
Orchestrates health replies: OpenAI-compatible (optional) → Groq → Gemini.
Shared by /api/generate and WhatsApp webhook.
"""
from __future__ import annotations

import asyncio
import logging
import os
from typing import Any, Optional

import httpx
from google.api_core import exceptions as google_api_exceptions

from services.language import detect_language
from services.prompts import SYSTEM_HEALTH_CHAT
from services.safety import append_clinic_referral, check_safety

logger = logging.getLogger(__name__)

BACKEND_IDS = frozenset({"auto", "groq", "gemini", "openai_compat"})
# Unversioned ids like gemini-1.5-flash are retired for generateContent (use ListModels / docs).
DEFAULT_GEMINI_MODEL = "gemini-2.0-flash"


def _openai_compat_configured() -> bool:
    """Any OpenAI-compatible server (OpenRouter, Azure OpenAI, vLLM, LiteLLM proxy, etc.)."""
    return bool(os.getenv("OPENAI_COMPAT_BASE_URL") and os.getenv("OPENAI_COMPAT_MODEL"))


def _openai_compat_sync(message: str, mode: str) -> str:
    base = os.environ["OPENAI_COMPAT_BASE_URL"].rstrip("/")
    model = os.environ["OPENAI_COMPAT_MODEL"]
    api_key = os.getenv("OPENAI_COMPAT_API_KEY", "")
    temperature = float(os.getenv("OPENAI_COMPAT_TEMPERATURE", "0.45"))
    max_tokens = int(os.getenv("OPENAI_COMPAT_MAX_TOKENS", "512"))
    user = message
    if mode == "translate":
        user = f"Translate the following to Pashto: {message}"
    url = f"{base}/chat/completions"
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_HEALTH_CHAT},
            {"role": "user", "content": user},
        ],
        "max_tokens": max_tokens,
        "temperature": temperature,
    }
    try:
        with httpx.Client(timeout=120.0) as client:
            r = client.post(url, headers=headers, json=payload)
            r.raise_for_status()
            data = r.json()
    except httpx.HTTPStatusError as e:
        body = e.response.text[:500] if e.response is not None else ""
        raise RuntimeError(f"OpenAI-compatible API HTTP {e.response.status_code}: {body}") from e
    except httpx.RequestError as e:
        raise RuntimeError(f"OpenAI-compatible API request failed: {e}") from e
    try:
        text = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as e:
        raise RuntimeError("OpenAI-compatible API returned an unexpected response shape") from e
    if not text or not str(text).strip():
        raise RuntimeError("empty OpenAI-compatible response")
    return str(text).strip()


def _groq_sync(message: str, mode: str) -> str:
    from groq import Groq

    client = Groq(api_key=os.environ["GROQ_API_KEY"])
    model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
    temperature = float(os.getenv("GROQ_TEMPERATURE", "0.45"))
    max_tokens = int(os.getenv("GROQ_MAX_TOKENS", "512"))
    user = message
    if mode == "translate":
        user = f"Translate the following to Pashto: {message}"
    completion = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": SYSTEM_HEALTH_CHAT},
            {"role": "user", "content": user},
        ],
        max_tokens=max_tokens,
        temperature=temperature,
    )
    text = completion.choices[0].message.content
    if not text:
        raise RuntimeError("empty Groq response")
    return text.strip()


def _gemini_sync(message: str, mode: str) -> str:
    import google.generativeai as genai

    genai.configure(api_key=os.environ["GEMINI_API_KEY"])
    model_name = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL)
    temperature = float(os.getenv("GEMINI_TEMPERATURE", "0.45"))
    max_tokens = int(os.getenv("GEMINI_MAX_OUTPUT_TOKENS", "512"))

    model = genai.GenerativeModel(
        model_name,
        system_instruction=SYSTEM_HEALTH_CHAT,
        generation_config={
            "temperature": temperature,
            "max_output_tokens": max_tokens,
        },
    )
    user = message
    if mode == "translate":
        user = f"Translate the following to Pashto: {message}"
    try:
        response = model.generate_content(user)
    except google_api_exceptions.NotFound as e:
        raise RuntimeError(
            f"Gemini model not available ({model_name!r}). Set GEMINI_MODEL to a current id "
            f"(e.g. {DEFAULT_GEMINI_MODEL!r}); see https://ai.google.dev/gemini-api/docs/models"
        ) from e
    except google_api_exceptions.ResourceExhausted as e:
        raise RuntimeError(
            "Gemini quota or rate limit exceeded (free tier has per-minute and daily caps; "
            "some models show limit 0 until billing or a different model is enabled). "
            "Wait and retry, try another GEMINI_MODEL, enable billing in Google AI / Cloud, "
            "or use backend auto with GROQ_API_KEY / OPENAI_COMPAT_* . "
            "See https://ai.google.dev/gemini-api/docs/rate-limits"
        ) from e
    try:
        text = response.text
    except ValueError as e:
        raise RuntimeError("Gemini blocked or returned no text") from e
    if not text or not text.strip():
        raise RuntimeError("empty Gemini response")
    return text.strip()


async def generate_with_fallbacks(message: str, mode: str = "health") -> tuple[str, str]:
    """
    Returns (assistant_text, model_label). OpenAI-compatible (if set) → Groq → Gemini.
    """
    errors: list[str] = []

    if _openai_compat_configured():
        try:
            text = await asyncio.to_thread(_openai_compat_sync, message, mode)
            model = os.environ["OPENAI_COMPAT_MODEL"]
            return text, f"openai_compat:{model}"
        except Exception as e:
            errors.append(f"openai_compat: {e}")
            logger.warning("OpenAI-compatible backend failed: %s", e)

    if os.getenv("GROQ_API_KEY"):
        try:
            text = await asyncio.to_thread(_groq_sync, message, mode)
            model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
            return text, f"groq:{model}"
        except Exception as e:
            errors.append(f"groq: {e}")
            logger.warning("Groq failed: %s", e)

    if os.getenv("GEMINI_API_KEY"):
        try:
            text = await asyncio.to_thread(_gemini_sync, message, mode)
            model = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL)
            return text, f"gemini:{model}"
        except Exception as e:
            errors.append(f"gemini: {e}")
            logger.warning("Gemini failed: %s", e)

    raise RuntimeError(
        "All AI backends failed. Configure OPENAI_COMPAT_BASE_URL + OPENAI_COMPAT_MODEL, "
        "and/or GROQ_API_KEY, and/or GEMINI_API_KEY. Errors: " + " | ".join(errors)
    )


async def generate_one_backend(message: str, mode: str, backend: str) -> tuple[str, str]:
    """Single backend only (no fallback)."""
    b = backend.strip().lower()
    if b not in BACKEND_IDS or b == "auto":
        raise ValueError(f"backend must be one of: groq, gemini, openai_compat (got {backend!r})")

    if b == "openai_compat":
        if not _openai_compat_configured():
            raise RuntimeError("OPENAI_COMPAT_BASE_URL and OPENAI_COMPAT_MODEL must be set")
        text = await asyncio.to_thread(_openai_compat_sync, message, mode)
        mid = os.environ["OPENAI_COMPAT_MODEL"]
        return text, f"openai_compat:{mid}"

    if b == "groq":
        if not os.getenv("GROQ_API_KEY"):
            raise RuntimeError("GROQ_API_KEY not set")
        text = await asyncio.to_thread(_groq_sync, message, mode)
        mid = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
        return text, f"groq:{mid}"

    if b == "gemini":
        if not os.getenv("GEMINI_API_KEY"):
            raise RuntimeError("GEMINI_API_KEY not set")
        text = await asyncio.to_thread(_gemini_sync, message, mode)
        mid = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL)
        return text, f"gemini:{mid}"

    raise RuntimeError("unreachable")


def backend_availability() -> dict[str, Any]:
    """For GET /api/llm/backends — no secrets."""
    return {
        "openai_compat": {
            "configured": _openai_compat_configured(),
            "env": [
                "OPENAI_COMPAT_BASE_URL",
                "OPENAI_COMPAT_MODEL",
                "OPENAI_COMPAT_API_KEY (optional for local servers)",
            ],
            "model_default": os.getenv("OPENAI_COMPAT_MODEL") or None,
            "description": "Any OpenAI /chat/completions API—use for stronger multilingual models, Azure, OpenRouter, or self-hosted vLLM.",
        },
        "groq": {
            "configured": bool(os.getenv("GROQ_API_KEY")),
            "env": ["GROQ_API_KEY", "GROQ_MODEL (optional)"],
            "model_default": os.getenv("GROQ_MODEL", "llama-3.1-8b-instant"),
        },
        "gemini": {
            "configured": bool(os.getenv("GEMINI_API_KEY")),
            "env": ["GEMINI_API_KEY", "GEMINI_MODEL (optional)"],
            "model_default": os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL),
        },
        "auto": {
            "description": "Try OpenAI-compatible (if configured), then Groq, then Gemini until one succeeds",
        },
    }


async def complete_health_reply(
    message: str,
    mode: str = "health",
    language: Optional[str] = None,
    backend: str = "auto",
) -> dict[str, Any]:
    lang = language or detect_language(message)
    b = (backend or "auto").strip().lower()

    if b == "auto":
        text, model_id = await generate_with_fallbacks(message, mode)
    else:
        text, model_id = await generate_one_backend(message, mode, b)

    safety = await check_safety(text)
    if not safety["safe"] and safety.get("revised"):
        text = safety["revised"]
    text = append_clinic_referral(text, lang)

    return {
        "response": text,
        "language": lang,
        "safe": safety["safe"],
        "model": model_id,
        "backend": b if b != "auto" else "auto",
    }
