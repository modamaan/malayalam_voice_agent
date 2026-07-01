"use client";

import { useEffect, useRef, useState } from "react";

export default function AudioPlayer({
  audioBase64,
  audioUrl,
  autoPlay = false,
}: {
  audioBase64?: string;
  audioUrl?: string;
  autoPlay?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let url = audioUrl || "";
    if (!url && audioBase64) {
      const blob = b64ToBlob(audioBase64, "audio/wav");
      url = URL.createObjectURL(blob);
    }
    
    if (!url) return;

    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onloadedmetadata = () => setDuration(audio.duration);
    audio.ontimeupdate = () => setProgress(audio.currentTime / audio.duration);
    audio.onended = () => {
      setPlaying(false);
      setProgress(0);
    };

    if (autoPlay) {
      audio.play().then(() => setPlaying(true)).catch(() => { });
    }

    return () => {
      audio.pause();
      if (!audioUrl && audioBase64) {
        URL.revokeObjectURL(url);
      }
    };
  }, [audioBase64, audioUrl, autoPlay]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => { });
    }
  };

  const fmt = (s: number) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <div className="flex items-center gap-3 bg-zinc-800/60 border border-white/8 rounded-xl px-3 py-2 min-w-[200px]">
      {/* Play/pause */}
      <button
        onClick={togglePlay}
        className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center flex-shrink-0 hover:opacity-90 transition"
        title={playing ? "Pause" : "Play"}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5 ml-0.5">
            <polygon points="5,3 19,12 5,21" />
          </svg>
        )}
      </button>

      {/* Waveform bars */}
      <div className="flex items-center gap-[3px] h-5">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className={`w-[2px] rounded-full bg-violet-400 transition-all ${playing ? "wave-bar" : "h-[4px] opacity-40"
              }`}
            style={playing ? { animationDelay: `${(i * 0.06).toFixed(2)}s` } : {}}
          />
        ))}
      </div>

      {/* Duration */}
      <span className="text-xs text-zinc-500 flex-shrink-0 ml-auto">
        {duration > 0 ? fmt(duration) : "—"}
      </span>
    </div>
  );
}

function b64ToBlob(b64: string, mime: string): Blob {
  const bytes = atob(b64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
