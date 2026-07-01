# Malayalam Voice Agent

A premium, full-stack voice assistant built for Mohamed Amaan's freelance development services. Customers can speak in any language, and the agent will reply in Malayalam using context about your business.

## Features
- 🎙 **Cross-lingual STT**: Understands Malayalam, English, Hindi, etc. (via OpenAI Whisper)
- 🧠 **Context-Aware LLM**: Knows your name, services, and contact details (via OpenAI GPT)
- 🔊 **Malayalam TTS**: Speaks replies naturally (via Meta's MMS-TTS)
- 🎨 **Premium UI**: Dark mode, waveform animations, typing indicators (Next.js + Tailwind)

## Setup Instructions

### 1. Backend Setup
Open a terminal and run:
```powershell
cd backend
pip install -r requirements.txt
```

Set your OpenAI API key (required for generating replies):
```powershell
$env:OPENAI_API_KEY="sk-your-openai-api-key"
```

Start the FastAPI server:
```powershell
uvicorn main:app --reload --port 8000
```
*Note: The first time you start the server, it will download the Whisper and MMS-TTS models (~1-2GB).*

### 2. Frontend Setup
Open a **new** terminal and run:
```powershell
cd frontend
npm install
npm run dev
```

### 3. Usage
Open `http://localhost:3000` in your browser.
You can type a message (e.g., "What services do you provide?") or click the microphone to speak. The agent will respond in Malayalam text and voice.

## Customization
To change the agent's behavior, services, or contact info, edit the `SYSTEM_PROMPT` inside `backend/company_config.py`.
