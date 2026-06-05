"use client";

import { ChatMessage } from "@/lib/types";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Bot, User } from "lucide-react";

interface Props {
  message: ChatMessage;
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 bg-gray-400 rounded-full animate-pulse-dot"
          style={{ animationDelay: `${i * 0.16}s` }}
        />
      ))}
    </div>
  );
}

export default function MessageBubble({ message }: Props) {
  if (message.role === "tool" || message.tool_calls) return null;

  const isUser = message.role === "user";
  const timeStr = format(message.timestamp, "HH:mm", { locale: ko });

  return (
    <div
      className={`flex gap-3 animate-slide-up ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
          isUser ? "bg-medical-500" : "bg-gray-100"
        }`}
      >
        {isUser ? (
          <User size={15} className="text-white" />
        ) : (
          <Bot size={15} className="text-medical-500" />
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        {!isUser && (
          <span className="text-xs text-gray-400 ml-1">케어봇</span>
        )}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-medical-500 text-white rounded-tr-sm"
              : "bg-white border border-gray-100 text-gray-800 rounded-tl-sm shadow-sm"
          }`}
        >
          {message.isStreaming ? <ThinkingDots /> : message.content}
        </div>
        <span className="text-[10px] text-gray-400 px-1">{timeStr}</span>
      </div>
    </div>
  );
}
