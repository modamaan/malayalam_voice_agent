"use client";

type Status = "idle" | "listening" | "thinking" | "speaking" | "error";

export default function StatusBadge({ status }: { status: Status }) {
  const config = {
    idle: { color: "bg-green-500", text: "Ready" },
    listening: { color: "bg-red-500 animate-pulse", text: "Listening..." },
    thinking: { color: "bg-yellow-500 animate-pulse", text: "Thinking..." },
    speaking: { color: "bg-blue-500", text: "Speaking..." },
    error: { color: "bg-red-600", text: "Error" },
  };

  const current = config[status] || config.idle;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-white/10 text-xs font-medium">
      <div className={`w-2 h-2 rounded-full ${current.color}`} />
      <span className="text-zinc-300">{current.text}</span>
    </div>
  );
}
