import AudioPlayer from "./AudioPlayer";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  transcript?: string;
  audioBase64?: string;
  userAudioUrl?: string;
};

export default function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const hasAudio = !!message.audioBase64 || !!message.userAudioUrl;

  return (
    <div className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-6`}>
      {/* Avatar for AI */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center flex-shrink-0 mr-3 mt-1 shadow-lg shadow-violet-500/20">
          <span className="text-white font-bold text-sm">A</span>
        </div>
      )}

      <div className={`flex flex-col gap-2 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        {/* Only show text bubble if there is NO audio */}
        {!hasAudio && (
          <div
            className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${isUser
                ? "bg-gradient-to-br from-violet-600 to-blue-600 text-white rounded-tr-sm shadow-lg shadow-violet-500/20"
                : "bg-zinc-900 border border-white/8 text-zinc-100 rounded-tl-sm"
              }`}
          >
            <p className="ml-text">{message.text}</p>
          </div>
        )}

        {/* AI Audio Player */}
        {message.audioBase64 && (
          <AudioPlayer audioBase64={message.audioBase64} autoPlay={!isUser} />
        )}

        {/* User Audio Player */}
        {message.userAudioUrl && (
          <AudioPlayer audioUrl={message.userAudioUrl} autoPlay={false} />
        )}
      </div>
      
      {/* User Avatar */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-sm ml-3 mt-1">
          👤
        </div>
      )}
    </div>
  );
}
