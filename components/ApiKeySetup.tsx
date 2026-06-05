"use client";

import { useState } from "react";
import { KeyRound, ExternalLink, AlertCircle } from "lucide-react";

interface Props {
  onSave: (key: string) => void;
}

export default function ApiKeySetup({ onSave }: Props) {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = key.trim();
    if (!trimmed.startsWith("sk-or-")) {
      setError("OpenRouter API 키는 'sk-or-'로 시작해야 합니다.");
      return;
    }
    onSave(trimmed);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-medical-500 rounded-xl flex items-center justify-center">
            <span className="text-white text-xl font-bold">H+</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">행복의원</h1>
            <p className="text-sm text-gray-500">AI 예약 시스템</p>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <KeyRound size={20} className="text-medical-500" />
            <h2 className="text-lg font-semibold text-gray-800">
              OpenRouter API 키 설정
            </h2>
          </div>
          <p className="text-sm text-gray-500">
            AI 예약 도우미를 사용하려면 OpenRouter API 키가 필요합니다.
            키는 브라우저에만 저장되며 외부로 전송되지 않습니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API 키
            </label>
            <input
              type="password"
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                setError("");
              }}
              placeholder="sk-or-v1-..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent text-sm font-mono"
              autoFocus
            />
            {error && (
              <div className="flex items-center gap-1.5 mt-1.5 text-red-500 text-xs">
                <AlertCircle size={12} />
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!key.trim()}
            className="w-full bg-medical-500 hover:bg-medical-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
          >
            시작하기
          </button>
        </form>

        <a
          href="https://openrouter.ai/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 mt-4 text-sm text-medical-500 hover:text-medical-600 transition-colors"
        >
          <ExternalLink size={14} />
          API 키 발급받기 (openrouter.ai)
        </a>
      </div>
    </div>
  );
}
