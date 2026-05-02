from langdetect import detect

def detect_language(text: str) -> str:
    """
    Returns: 'ps' (Pashto), 'fa' (Dari/Farsi), 'en' (English), 'unknown'
    """
    try:
        lang = detect(text)
        if lang in ["ps"]:
            return "ps"
        elif lang in ["fa", "ur"]:
            # langdetect often confuses Dari with Farsi/Urdu
            return "fa"
        elif lang == "en":
            return "en"
        else:
            return "fa"  # default to Dari for Afghan context
    except Exception:
        return "fa"

def get_language_name(code: str) -> str:
    names = {"ps": "Pashto", "fa": "Dari", "en": "English"}
    return names.get(code, "Dari")
