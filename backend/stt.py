"""
stt.py — Speech-to-Text using OpenAI API.
Transcribes customer voice recordings to text.
"""

import os
import tempfile
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

class WhisperSTT:
    """Uses OpenAI's Whisper API instead of a local model."""
    def __init__(self, model_size: str = "base"):
        print("[STT] Using OpenAI Whisper API")

    def transcribe(self, audio_bytes: bytes, suffix: str = ".webm") -> str:
        """
        Convert audio bytes → transcribed text string using OpenAI API.
        """
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as f:
            f.write(audio_bytes)
            tmp_path = f.name

        try:
            with open(tmp_path, "rb") as audio_file:
                transcription = client.audio.transcriptions.create(
                    model="whisper-1", 
                    file=audio_file,
                    prompt="നമസ്കാരം, ഇത് മലയാളം ആണ്. Hello, this is English." # Guide Whisper for both languages
                )
            return transcription.text.strip()
        finally:
            os.unlink(tmp_path)
