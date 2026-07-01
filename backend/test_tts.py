import sys
import os
sys.path.append(os.path.dirname(__file__))

from tts import MalayalamTTS
from company_config import AGENT_GREETING

print("Initializing TTS...")
try:
    tts = MalayalamTTS()
    print("Synthesizing greeting...")
    audio = tts.synthesize(AGENT_GREETING)
    print("Success! Audio length:", len(audio))
except Exception as e:
    print("ERROR:", e)
