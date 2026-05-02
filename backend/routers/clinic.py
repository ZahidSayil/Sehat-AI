from fastapi import APIRouter

router = APIRouter()

# Placeholder BPHS facility data — replace with real MOPH database
CLINICS = [
    {"id": 1, "name": "Kabul District Hospital", "province": "Kabul", "lat": 34.5253, "lng": 69.1783, "type": "District Hospital", "phone": "+93-20-220-0001"},
    {"id": 2, "name": "Indira Gandhi Children Hospital", "province": "Kabul", "lat": 34.5289, "lng": 69.1723, "type": "Specialist Hospital", "phone": "+93-20-220-0002"},
    {"id": 3, "name": "Kandahar Regional Hospital", "province": "Kandahar", "lat": 31.6257, "lng": 65.7371, "type": "Regional Hospital", "phone": "+93-50-220-0003"},
    {"id": 4, "name": "Herat Regional Hospital", "province": "Herat", "lat": 34.3529, "lng": 62.2040, "type": "Regional Hospital", "phone": "+93-40-220-0004"},
    {"id": 5, "name": "Mazar-e-Sharif Hospital", "province": "Balkh", "lat": 36.7069, "lng": 67.1100, "type": "Regional Hospital", "phone": "+93-50-220-0005"},
]

@router.get("/clinics")
def get_clinics(province: str = None):
    if province:
        return [c for c in CLINICS if c["province"].lower() == province.lower()]
    return CLINICS

@router.get("/clinics/nearest")
def get_nearest(lat: float, lng: float):
    import math
    def distance(c):
        return math.sqrt((c["lat"] - lat) ** 2 + (c["lng"] - lng) ** 2)
    sorted_clinics = sorted(CLINICS, key=distance)
    return sorted_clinics[:3]
