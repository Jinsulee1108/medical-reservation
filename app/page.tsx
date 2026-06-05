"use client";

import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { getApiKey, saveApiKey, clearApiKey } from "@/lib/storage";
import { getUpcomingAppointments } from "@/lib/appointments";
import { Appointment } from "@/lib/types";
import ApiKeySetup from "@/components/ApiKeySetup";
import ChatInterface from "@/components/ChatInterface";
import AppointmentSidebar from "@/components/AppointmentSidebar";
import { CalendarDays, LayoutDashboard } from "lucide-react";

export default function HomePage() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const key = getApiKey();
    if (key) setApiKey(key);
    setAppointments(getUpcomingAppointments());
  }, []);

  const refreshAppointments = useCallback(() => {
    setAppointments(getUpcomingAppointments());
  }, []);

  function handleSaveKey(key: string) {
    saveApiKey(key);
    setApiKey(key);
  }

  function handleLogout() {
    clearApiKey();
    setApiKey(null);
  }

  if (!mounted) return null;
  if (!apiKey) return <ApiKeySetup onSave={handleSaveKey} />;

  const today = format(new Date(), "yyyy년 M월 d일 (eee)", { locale: ko });

  return (
    <div className="flex flex-col h-full">
      {/* Top header */}
      <header className="flex items-center justify-between px-5 py-3 bg-white border-b border-gray-100 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-medical-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">H+</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900 leading-tight">
              행복의원
            </h1>
            <p className="text-xs text-gray-400">AI 예약 시스템</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm text-gray-500">{today}</span>

          {/* Mobile sidebar toggle */}
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="lg:hidden relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <CalendarDays size={18} />
            {appointments.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-medical-500 rounded-full" />
            )}
          </button>

          <div className="hidden sm:flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5">
            <LayoutDashboard size={13} className="text-gray-400" />
            <span className="text-xs text-gray-500">
              예약 {appointments.length}건
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Sidebar — desktop always visible, mobile as overlay */}
        <div
          className={`
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            lg:translate-x-0
            absolute lg:relative z-20 lg:z-auto
            h-full transition-transform duration-200
          `}
        >
          <AppointmentSidebar
            appointments={appointments}
            onRefresh={refreshAppointments}
          />
        </div>

        {/* Mobile overlay backdrop */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-10 bg-black/20"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Chat */}
        <main className="flex-1 flex flex-col min-h-0 min-w-0">
          <ChatInterface
            apiKey={apiKey}
            onLogout={handleLogout}
            onAppointmentChange={refreshAppointments}
          />
        </main>
      </div>
    </div>
  );
}
