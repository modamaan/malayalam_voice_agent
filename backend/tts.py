"""
tts.py — Malayalam Text-to-Speech using Sarvam AI API.
Returns highly realistic Malayalam audio.
"""

import os
import base64
import requests
from dotenv import load_dotenv

load_dotenv()

SARVAM_API_KEY = os.environ.get("SARVAM_API_KEY")

class MalayalamTTS:
    """Uses Sarvam AI's TTS API for native Indian languages."""
    
    def __init__(self):
        if not SARVAM_API_KEY:
            print("[TTS] WARNING: SARVAM_API_KEY not found in .env")
        else:
            print("[TTS] Using Sarvam AI TTS API")

    def synthesize(self, text: str) -> bytes:
        """Convert Malayalam text → WAV bytes using Sarvam API."""
        if not text.strip():
            raise ValueError("Text cannot be empty")
            
        if not SARVAM_API_KEY:
            raise ValueError("SARVAM_API_KEY is missing from .env file")

        url = "https://api.sarvam.ai/text-to-speech"
        
        headers = {
            "api-subscription-key": SARVAM_API_KEY,
            "Content-Type": "application/json"
        }
        
        payload = {
            "inputs": [text],
            "target_language_code": "ml-IN",
            "speaker": "kavya",
            "speech_sample_rate": 24000,
            "enable_preprocessing": True,
            "model": "bulbul:v3"
        }
        
        response = requests.post(url, json=payload, headers=headers)
        
        if not response.ok:
            raise Exception(f"Sarvam API Error {response.status_code}: {response.text}")
            
        data = response.json()
        
        if "audios" not in data or len(data["audios"]) == 0:
            raise Exception("No audio returned from Sarvam API")
            
        # Sarvam returns the audio as a base64 encoded string
        audio_b64 = data["audios"][0]
        
        # Decode base64 to raw WAV bytes
        return base64.b64decode(audio_b64)
