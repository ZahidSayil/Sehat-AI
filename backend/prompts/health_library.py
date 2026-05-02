# Curated health prompts for top Afghan health conditions

HEALTH_TOPICS = {
    "fever": {
        "ps": "تبه او د سر درد لپاره لومړنۍ درملنه",
        "fa": "درمان اولیه تب و سردرد",
        "prompt": "What is the first aid treatment for fever and headache in adults and children?"
    },
    "maternal": {
        "ps": "د حمل پرمهال د مور روغتیا",
        "fa": "سلامت مادر در دوران بارداری",
        "prompt": "What are the key health guidelines for pregnant women including nutrition, danger signs, and antenatal care?"
    },
    "child_nutrition": {
        "ps": "د ماشوم تغذیه او وده",
        "fa": "تغذیه و رشد کودک",
        "prompt": "What are the nutritional guidelines for children under 5 years old including breastfeeding and complementary feeding?"
    },
    "malnutrition": {
        "ps": "د ماشوم د ناسم تغذیې نښې",
        "fa": "علائم سوءتغذیه در کودکان",
        "prompt": "What are the signs of malnutrition in children and what should parents do?"
    },
    "diarrhea": {
        "ps": "د ماشوم اسهال او د ORS جوړول",
        "fa": "اسهال کودک و تهیه ORS",
        "prompt": "How to treat diarrhea in children at home including how to make oral rehydration solution (ORS)?"
    },
    "respiratory": {
        "ps": "د سږو ناروغي او سږي ککړتیا",
        "fa": "بیماری تنفسی و عفونت ریه",
        "prompt": "What are the signs of respiratory infection and pneumonia in children and adults and when to seek care?"
    },
    "mental_health": {
        "ps": "د روحي روغتیا ساتنه",
        "fa": "مراقبت از سلامت روان",
        "prompt": "What are simple mental health coping strategies for stress, anxiety and trauma in Afghan communities?"
    },
    "emergency": {
        "ps": "د بیړني حالت لپاره لومړنۍ مرسته",
        "fa": "کمک های اولیه در موارد اورژانسی",
        "prompt": "What are the basic first aid steps for common emergencies including bleeding, burns, and unconsciousness?"
    }
}

def get_topic_prompt(topic: str) -> str:
    return HEALTH_TOPICS.get(topic, {}).get("prompt", "")

def list_topics() -> list:
    return list(HEALTH_TOPICS.keys())
