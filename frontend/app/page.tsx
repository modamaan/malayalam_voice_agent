"use client";

import { useEffect, useRef, useState } from "react";
import ChatMessage from "@/components/ChatMessage";
import VoiceButton from "@/components/VoiceButton";
import StatusBadge from "@/components/StatusBadge";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  transcript?: string;
  audioBase64?: string;
  userAudioUrl?: string;
};

const PRESET_QUESTIONS = [
  "What services do you offer?",
  "How much does a custom website cost?",
  "Do you build Android & iOS apps?",
  "How can I contact Amaan?"
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "listening" | "thinking" | "speaking" | "error">("idle");
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Use environment variable for backend URL, default to localhost for local dev
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load initial greeting
  useEffect(() => {
    fetch(`${API_URL}/greeting`)
      .then((res) => res.json())
      .then((data) => {
        setMessages([
          {
            id: "greeting",
            role: "assistant",
            text: data.text,
            audioBase64: data.audio_base64,
          },
        ]);
      })
      .catch((err) => console.error("Failed to load greeting", err))
      .finally(() => setIsInitializing(false));
  }, []);

  const sendText = async (e?: React.FormEvent, presetText?: string) => {
    e?.preventDefault();
    const textToSend = presetText || input.trim();
    if (!textToSend || status !== "idle") return;

    if (!presetText) setInput("");
    setStatus("thinking");

    const newMessages = [...messages, { id: Date.now().toString(), role: "user" as const, text: textToSend }];
    setMessages(newMessages);

    try {
      const history = newMessages.map(m => ({ role: m.role, content: m.text }));

      const res = await fetch(`${API_URL}/chat/text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend, history }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || "Server error");
      }
      const data = await res.json();

      setStatus("speaking");
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          text: data.reply_text,
          audioBase64: data.audio_base64,
        },
      ]);

      // Reset status after a delay assuming audio plays
      setTimeout(() => setStatus("idle"), 2000);

    } catch (err: any) {
      console.error(err);
      alert("Error: " + err.message);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  const toggleRecording = async () => {
    if (status === "listening" && mediaRecorder) {
      // Stop recording
      mediaRecorder.stop();
      setStatus("thinking");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const userAudioUrl = URL.createObjectURL(blob);

        // Optimistic user message for voice
        const tempId = Date.now().toString();
        setMessages(prev => [...prev, { id: tempId, role: "user", text: "🎙 (Voice message)", userAudioUrl }]);

        const formData = new FormData();
        formData.append("audio", blob, "voice.webm");

        try {
          const res = await fetch(`${API_URL}/chat/voice`, {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.detail || "Server error");
          }
          const data = await res.json();

          // Update user message with transcript
          setMessages(prev =>
            prev.map(m => m.id === tempId ? { ...m, text: data.transcript || "🎙 (Voice)" } : m)
          );

          setStatus("speaking");
          setMessages(prev => [
            ...prev,
            {
              id: Date.now().toString(),
              role: "assistant",
              text: data.reply_text,
              audioBase64: data.audio_base64,
            },
          ]);

          setTimeout(() => setStatus("idle"), 2000);

        } catch (err: any) {
          console.error(err);
          alert("Error: " + err.message);
          setStatus("error");
          setTimeout(() => setStatus("idle"), 3000);
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setStatus("listening");
    } catch (err) {
      console.error("Microphone access denied", err);
      alert("Please allow microphone access to use voice chat.");
    }
  };

  return (
    <main className="flex flex-col h-screen max-w-3xl mx-auto bg-zinc-950 shadow-2xl border-x border-white/5 relative">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-zinc-950/80 backdrop-blur-md z-10">
        <div>
          <h1 className="text-lg font-semibold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Amaan AI Assistant
          </h1>
          <p className="text-xs text-zinc-500">Malayalam Voice Agent</p>
        </div>
        <StatusBadge status={status} />
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {isInitializing ? (
          <div className="flex w-full justify-start mb-6 animate-pulse opacity-70">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex-shrink-0 mr-3 mt-1" />
            <div className="px-4 py-4 rounded-2xl bg-zinc-900 border border-white/5 w-64 h-14" />
          </div>
        ) : (
          messages.map((m) => (
            <ChatMessage key={m.id} message={m} />
          ))
        )}
        
        {status === "thinking" && (
          <div className="flex gap-2 text-zinc-500 text-sm ml-2">
            <div className="dot-1">●</div><div className="dot-2">●</div><div className="dot-3">●</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 sm:p-4 bg-zinc-950 border-t border-white/5 flex flex-col gap-2 sm:gap-3">
        {/* Preset Questions */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
          {PRESET_QUESTIONS.map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => sendText(undefined, q)}
              disabled={status !== "idle" || isInitializing}
              className="px-3 py-1.5 sm:px-4 sm:py-1.5 rounded-full bg-zinc-900 border border-white/10 text-[11px] sm:text-xs text-zinc-300 whitespace-nowrap hover:bg-zinc-800 transition disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => sendText(e)} className="flex items-end gap-2 sm:gap-3 w-full">
          <div className="flex-1 min-w-0 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isInitializing}
              placeholder={isInitializing ? "Initializing agent..." : "Type your message..."}
              className="w-full bg-zinc-900 border border-white/10 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-sm focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 resize-none ml-text min-h-[44px] sm:min-h-[50px] max-h-[100px] sm:max-h-[120px] disabled:opacity-50"
              rows={input.split('\n').length > 1 ? Math.min(input.split('\n').length, 3) : 1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendText();
                }
              }}
            />
          </div>

          <div className="flex-shrink-0 flex items-center justify-center">
            {input.trim() ? (
              <button
                type="submit"
                disabled={status !== "idle" || isInitializing}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center disabled:opacity-50 transition-opacity hover:opacity-90"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 ml-1">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            ) : (
              <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center">
                <VoiceButton
                  isRecording={status === "listening"}
                  onClick={toggleRecording}
                  disabled={(status !== "idle" && status !== "listening") || isInitializing}
                />
              </div>
            )}
          </div>
        </form>
      </div>

    </main>
  );
}
