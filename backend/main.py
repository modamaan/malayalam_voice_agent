"""
main.py — FastAPI backend for the Malayalam Voice Agent.

Endpoints:
  GET  /health          → health check
  POST /chat/text       → text message → Malayalam voice reply
  POST /chat/voice      → voice recording → transcribe → Malayalam voice reply
  GET  /greeting        → initial agent greeting audio

Run:
  uvicorn main:app --reload --port 8000
"""

import base64
import os

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from company_config import AGENT_GREETING
from llm import get_reply
from stt import WhisperSTT
from tts import MalayalamTTS

# ─── App setup ────────────────────────────────────────────────────────────────

app = FastAPI(title="Amaan Voice Agent", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow Cloudflare Pages and local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Model singletons (load once at startup) ──────────────────────────────────

tts_engine = MalayalamTTS()
stt_engine = WhisperSTT()


# ─── Request models ───────────────────────────────────────────────────────────

class TextRequest(BaseModel):
    message: str
    history: list[dict] = []


# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {"message": "Amaan AI Backend is running!"}

@app.get("/health")
def health():
    return {"status": "ok", "agent": "Amaan AI"}


# Cache for the greeting to prevent API calls on every page refresh
greeting_cache = {
    "text": AGENT_GREETING,
    "audio_base64": None
}

@app.get("/greeting")
def greeting():
    """Return the agent's greeting message + audio on page load."""
    try:
        if greeting_cache["audio_base64"] is None:
            audio_bytes = tts_engine.synthesize(AGENT_GREETING)
            greeting_cache["audio_base64"] = base64.b64encode(audio_bytes).decode()
            
        return greeting_cache
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/text")
async def chat_text(request: TextRequest):
    """
    Receive a text message from the customer.
    Returns: Malayalam reply text + base64-encoded WAV audio.
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    try:
        reply_text  = get_reply(request.message, request.history)
        audio_bytes = tts_engine.synthesize(reply_text)
        return {
            "reply_text":   reply_text,
            "audio_base64": base64.b64encode(audio_bytes).decode(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/voice")
async def chat_voice(audio: UploadFile = File(...)):
    """
    Receive a voice recording from the customer.
    Returns: transcription + Malayalam reply text + base64 WAV audio.
    """
    try:
        audio_bytes = await audio.read()

        # Detect file extension from content type
        ct  = audio.content_type or ""
        ext = ".webm" if "webm" in ct else ".wav" if "wav" in ct else ".webm"

        transcript  = stt_engine.transcribe(audio_bytes, ext)
        if not transcript:
            transcript = "(unable to transcribe)"

        reply_text  = get_reply(transcript)
        audio_out   = tts_engine.synthesize(reply_text)

        return {
            "transcript":   transcript,
            "reply_text":   reply_text,
            "audio_base64": base64.b64encode(audio_out).decode(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
