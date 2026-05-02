import os

SAFETY_ENABLED = os.getenv("SAFETY_ENABLED", "false").lower() == "true"

CLINIC_REFERRAL = {
    "ps": "\n\n⚠️ که ستاسو علامات جدي وي، مهرباني وکړئ د نږدې روغتیايي مرکز سره اړیکه ونیسئ.",
    "fa": "\n\n⚠️ اگر علائم شما جدی است، لطفاً با نزدیک‌ترین مرکز صحی تماس بگیرید.",
    "en": "\n\n⚠️ If your symptoms are serious, please contact your nearest health facility."
}

async def check_safety(response_text: str) -> dict:
    if not SAFETY_ENABLED:
        print("[SAFETY] Filter disabled — passing through")
        return {"safe": True, "reason": None, "revised": None}
    return {"safe": True, "reason": None, "revised": None}

def append_clinic_referral(text: str, lang: str = "ps") -> str:
    return text + CLINIC_REFERRAL.get(lang, CLINIC_REFERRAL["ps"])
