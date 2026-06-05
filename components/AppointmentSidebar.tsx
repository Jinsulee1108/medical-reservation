"use client";

import { Appointment } from "@/lib/types";
import { cancelAppointment } from "@/lib/appointments";
import { format, parseISO, isToday, isTomorrow } from "date-fns";
import { ko } from "date-fns/locale";
import {
  CalendarDays,
  Clock,
  Stethoscope,
  Trash2,
  CalendarX,
} from "lucide-react";

interface Props {
  appointments: Appointment[];
  onRefresh: () => void;
}

function departmentColor(dept: string): string {
  const map: Record<string, string> = {
    내과: "bg-blue-100 text-blue-700",
    정형외과: "bg-green-100 text-green-700",
    피부과: "bg-pink-100 text-pink-700",
    소아과: "bg-yellow-100 text-yellow-700",
    산부인과: "bg-purple-100 text-purple-700",
    안과: "bg-teal-100 text-teal-700",
  };
  return map[dept] ?? "bg-gray-100 text-gray-700";
}

function dateLabel(dateStr: string): string {
  const d = parseISO(dateStr);
  if (isToday(d)) return "오늘";
  if (isTomorrow(d)) return "내일";
  return format(d, "M월 d일 (eee)", { locale: ko });
}

export default function AppointmentSidebar({ appointments, onRefresh }: Props) {
  function handleCancel(id: string, patientName: string) {
    if (!confirm(`${patientName}님의 예약을 취소하시겠습니까?`)) return;
    cancelAppointment(id);
    onRefresh();
  }

  return (
    <aside className="w-full lg:w-80 xl:w-96 flex-shrink-0 flex flex-col bg-white border-r border-gray-100 h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-0.5">
          <CalendarDays size={18} className="text-medical-500" />
          <h2 className="font-semibold text-gray-800">예약 현황</h2>
        </div>
        <p className="text-xs text-gray-400">
          {appointments.length > 0
            ? `예정된 예약 ${appointments.length}건`
            : "예정된 예약이 없습니다"}
        </p>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <CalendarX size={36} className="text-gray-200 mb-3" />
            <p className="text-sm text-gray-400">예약 내역이 없습니다</p>
            <p className="text-xs text-gray-300 mt-1">
              채팅으로 새 예약을 만들어보세요
            </p>
          </div>
        ) : (
          appointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-gray-50 rounded-xl p-4 border border-gray-100 animate-fade-in"
            >
              {/* Date badge */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-medical-600 bg-medical-50 px-2 py-0.5 rounded-full">
                  {dateLabel(apt.date)}
                </span>
                <button
                  onClick={() => handleCancel(apt.id, apt.patientName)}
                  className="text-gray-300 hover:text-red-400 transition-colors p-0.5"
                  title="예약 취소"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Doctor + dept */}
              <div className="flex items-center gap-2 mb-2">
                <Stethoscope size={14} className="text-gray-400 flex-shrink-0" />
                <span className="text-sm font-medium text-gray-800">
                  {apt.doctorName} 원장
                </span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${departmentColor(apt.department)}`}
                >
                  {apt.department}
                </span>
              </div>

              {/* Time */}
              <div className="flex items-center gap-2 mb-2">
                <Clock size={13} className="text-gray-400 flex-shrink-0" />
                <span className="text-sm text-gray-600">
                  {format(parseISO(apt.date), "yyyy년 M월 d일")} {apt.time}
                </span>
              </div>

              {/* Patient + symptoms */}
              <div className="mt-2 pt-2 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">{apt.patientName}</span>
                  {apt.symptoms !== "미기재" && (
                    <span className="text-gray-400"> · {apt.symptoms}</span>
                  )}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick info footer */}
      <div className="px-5 py-3 border-t border-gray-100 bg-gray-50">
        <p className="text-xs text-gray-400 leading-relaxed">
          진료 문의: <span className="text-gray-500">02-1234-5678</span>
          <br />
          평일 09:00~18:00 · 토 09:00~13:00
        </p>
      </div>
    </aside>
  );
}
