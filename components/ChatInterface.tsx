"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ChatMessage } from "@/lib/types";
import { processConversationTurn } from "@/lib/openrouter";
import MessageBubble from "./MessageBubble";
import {
  Send,
  RefreshCcw,
  LogOut,
  Loader2,
} from "lucide-react";

const QUICK_ACTIONS = [
  { label: "예약 가능 시간 조회", prompt: "예약 가능한 시간을 알려주세요." },
  { label: "내과 예약하기", prompt: "내과 진료 예약을 하고 싶어요." },
  { label: "내 예약 확인", prompt: "제 예약 내역을 확인하고 싶어요." },
  { label: "예약 취소하기", prompt: "예약을 취소하고 싶어요." },
];

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "안녕하세요! 저는 행복의원 AI 예약 도우미 케어봇입니다. 😊\n\n진료 예약, 예약 취소, 가능한 시간 조회 등 무엇이든 도와드릴게요.\n\n아래 빠른 메뉴를 클릭하거나 직접 문의 내용을 입력해주세요.",
  timestamp: new Date(),
};

interface Props {
  apiKey: string;
  onLogout: () => void;
  onAppointmentChange: () => void;
}

export default function ChatInterface({
  apiKey,
  onLogout,
  onAppointmentChange,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;
      setError("");
      setInput("");

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text.trim(),
        timestamp: new Date(),
      };

      const thinkingMsg: ChatMessage = {
        id: "thinking",
        role: "assistant",
        content: "",
        timestamp: new Date(),
        isStreaming: true,
      };

      const withUser = [...messages, userMsg];
      setMessages([...withUser, thinkingMsg]);
      setIsLoading(true);

      try {
        const updated = await processConversationTurn(
          withUser,
          apiKey,
          (msgs) => {
            // While streaming tool calls, keep thinking indicator
            setMessages([...msgs, thinkingMsg]);
          }
        );
        setMessages(updated);
        onAppointmentChange();
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
        setError(msg);
        setMessages(withUser);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, apiKey, onAppointmentChange]
  );

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleReset() {
    setMessages([WELCOME]);
    setError("");
    setInput("");
  }

  const visibleMessages = messages.filter(
    (m) => !m.tool_calls || m.isStreaming
  );
  const showQuickActions =
    visibleMessages.length <= 1 && !isLoading;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {/* Chat header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-white flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-medical-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">AI</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">케어봇</p>
            <p className="text-[10px] text-green-500 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
              온라인
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="대화 초기화"
          >
            <RefreshCcw size={15} />
          </button>
          <button
            onClick={onLogout}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="로그아웃"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-gray-50 min-h-0">
        {visibleMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Quick actions */}
        {showQuickActions && (
          <div className="flex flex-wrap gap-2 mt-2 animate-fade-in">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                onClick={() => sendMessage(action.prompt)}
                className="px-3 py-1.5 bg-white border border-medical-200 text-medical-600 text-xs rounded-full hover:bg-medical-50 hover:border-medical-400 transition-colors shadow-sm"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
            오류: {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 px-4 py-3 bg-white border-t border-gray-100">
        <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 focus-within:border-medical-400 focus-within:ring-1 focus-within:ring-medical-200 transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="예약 관련 문의를 입력하세요... (Enter로 전송)"
            disabled={isLoading}
            rows={1}
            className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none min-h-[24px] max-h-32 disabled:opacity-50"
            style={{ lineHeight: "1.5" }}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 w-8 h-8 bg-medical-500 disabled:bg-gray-200 text-white disabled:text-gray-400 rounded-lg flex items-center justify-center transition-colors mb-0.5"
          >
            {isLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Send size={13} />
            )}
          </button>
        </div>
        <p className="text-[10px] text-gray-300 text-center mt-1.5">
          Shift+Enter로 줄바꿈 · Enter로 전송
        </p>
      </div>
    </div>
  );
}
