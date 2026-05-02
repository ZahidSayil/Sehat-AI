from fastapi import APIRouter, Request, HTTPException
import os

from services.generation import complete_health_reply

router = APIRouter()


@router.get("/webhook")
async def verify_webhook(request: Request):
    params = dict(request.query_params)
    if params.get("hub.verify_token") == os.getenv("WHATSAPP_VERIFY_TOKEN"):
        return int(params.get("hub.challenge", 0))
    raise HTTPException(403, "Verification failed")


@router.post("/webhook")
async def receive_message(request: Request):
    body = await request.json()
    try:
        entry = body["entry"][0]["changes"][0]["value"]
        msg = entry["messages"][0]
        sender = msg["from"]
        text = msg["text"]["body"] if msg["type"] == "text" else ""
    except (KeyError, IndexError):
        return {"status": "no message"}

    if not text:
        return {"status": "unsupported message type"}

    try:
        result = await complete_health_reply(text, "health", None)
        reply = result["response"]
    except RuntimeError:
        reply = "Sorry, the health assistant is temporarily unavailable. Please try again later."

    await send_whatsapp_message(sender, reply)
    return {"status": "sent"}


async def send_whatsapp_message(to: str, message: str):
    token = os.getenv("WHATSAPP_TOKEN")
    phone_id = os.getenv("WHATSAPP_PHONE_ID", "")
    if not token or not phone_id:
        return
    import httpx

    url = f"https://graph.facebook.com/v19.0/{phone_id}/messages"
    async with httpx.AsyncClient() as client:
        await client.post(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
            json={
                "messaging_product": "whatsapp",
                "to": to,
                "type": "text",
                "text": {"body": message},
            },
        )
