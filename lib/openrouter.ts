import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { ChatMessage, ToolCall } from "./types";
import {
  getAvailableSlots,
  bookAppointment,
  cancelAppointment,
  getUpcomingAppointments,
} from "./appointments";
import { DOCTORS } from "./doctors";

const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openrouter/auto";

function buildSystemPrompt(): string {
  const today = format(new Date(), "yyyy년 MM월 dd일 (eee)", { locale: ko });
  return `당신은 행복의원의 진료 예약 AI 어시스턴트 '케어봇'입니다.

[담당 업무]
환자 문의 인식 → 일정 확인 → 자동 예약 제안 순서로 환자를 안내합니다.

[프로세스]
1. 환자 메시지에서 의도를 정확히 파악합니다
2. appointment_action 함수를 호출해 필요한 작업을 수행합니다
3. 결과를 토대로 친절하고 명확하게 안내합니다

[진료과 안내]
• 내과 — 감기·발열·소화기·만성질환
• 정형외과 — 관절·척추·근골격계
• 피부과 — 피부질환·알레르기·피부관리
• 소아과 — 소아(14세 이하) 진료
• 산부인과 — 여성 건강·산전산후 관리
• 안과 — 시력·눈 질환

[진료 시간]
• 평일(월~금): 09:00~18:00 (점심 12:00~13:00)
• 토요일: 09:00~13:00 / 일요일·공휴일: 휴진

오늘: ${today}

예약 관련 모든 요청에는 반드시 appointment_action 함수를 사용하세요.
한국어로 응답하세요. 모든 응답은 친절하고 간결하게 작성하세요.`;
}

const TOOLS = [
  {
    type: "function",
    function: {
      name: "appointment_action",
      description:
        "진료 예약 관련 작업(가능 시간 조회, 신규 예약, 취소, 예약 목록 조회, 의료진 조회)을 수행합니다.",
      parameters: {
        type: "object",
        properties: {
          intent: {
            type: "string",
            enum: [
              "check_slots",
              "new_booking",
              "cancel",
              "list_appointments",
              "get_doctors",
            ],
            description:
              "check_slots: 가능한 시간 조회, new_booking: 예약 생성, cancel: 예약 취소, list_appointments: 내 예약 목록, get_doctors: 의료진 조회",
          },
          department: {
            type: "string",
            enum: ["내과", "정형외과", "피부과", "소아과", "산부인과", "안과"],
            description: "진료과",
          },
          preferred_date: {
            type: "string",
            description: "희망 날짜 (YYYY-MM-DD)",
          },
          doctor_id: {
            type: "string",
            description: "의사 ID (d1~d6)",
          },
          time: {
            type: "string",
            description: "예약 시간 (HH:MM)",
          },
          patient_name: {
            type: "string",
            description: "환자 이름",
          },
          symptoms: {
            type: "string",
            description: "주요 증상 또는 내원 사유",
          },
          appointment_id: {
            type: "string",
            description: "취소할 예약 ID",
          },
        },
        required: ["intent"],
      },
    },
  },
];

function executeToolCall(toolCall: ToolCall): string {
  try {
    const args = JSON.parse(toolCall.function.arguments);

    switch (args.intent) {
      case "check_slots": {
        const slots = getAvailableSlots(
          args.department,
          args.preferred_date,
          7
        );
        if (slots.length === 0) {
          return JSON.stringify({
            success: false,
            message: "해당 기간에 예약 가능한 시간이 없습니다.",
          });
        }
        // Group by date+doctor, take first 5 times per group, max 8 groups
        const grouped: Record<string, typeof slots> = {};
        for (const slot of slots) {
          const key = `${slot.date}||${slot.doctorId}`;
          if (!grouped[key]) grouped[key] = [];
          if (grouped[key].length < 5) grouped[key].push(slot);
        }
        const result = Object.values(grouped)
          .slice(0, 8)
          .map((group) => ({
            date: group[0].date,
            doctorId: group[0].doctorId,
            doctorName: group[0].doctorName,
            department: group[0].department,
            availableTimes: group.map((s) => s.time),
          }));
        return JSON.stringify({ success: true, slots: result });
      }

      case "new_booking": {
        if (
          !args.patient_name ||
          !args.doctor_id ||
          !args.preferred_date ||
          !args.time
        ) {
          return JSON.stringify({
            success: false,
            message:
              "예약에 필요한 정보가 부족합니다. 환자 이름, 의사(doctor_id), 날짜(preferred_date), 시간(time)이 필요합니다.",
          });
        }
        const apt = bookAppointment(
          args.patient_name,
          args.doctor_id,
          args.preferred_date,
          args.time,
          args.symptoms ?? "미기재"
        );
        if (!apt) {
          return JSON.stringify({
            success: false,
            message: "해당 시간은 이미 예약되었습니다. 다른 시간을 선택해주세요.",
          });
        }
        return JSON.stringify({ success: true, appointment: apt });
      }

      case "cancel": {
        if (!args.appointment_id) {
          const upcoming = getUpcomingAppointments();
          return JSON.stringify({
            success: false,
            message: "취소할 예약의 ID가 필요합니다.",
            upcomingAppointments: upcoming,
          });
        }
        const ok = cancelAppointment(args.appointment_id);
        return JSON.stringify({
          success: ok,
          message: ok
            ? "예약이 취소되었습니다."
            : "해당 예약을 찾을 수 없습니다.",
        });
      }

      case "list_appointments": {
        const appointments = getUpcomingAppointments();
        return JSON.stringify({ success: true, appointments });
      }

      case "get_doctors": {
        const doctors = args.department
          ? DOCTORS.filter((d) => d.department === args.department)
          : DOCTORS;
        return JSON.stringify({ success: true, doctors });
      }

      default:
        return JSON.stringify({ success: false, message: "알 수 없는 작업입니다." });
    }
  } catch {
    return JSON.stringify({
      success: false,
      message: "작업 처리 중 오류가 발생했습니다.",
    });
  }
}

function toApiMessages(messages: ChatMessage[]) {
  return messages.map((m) => {
    if (m.role === "tool") {
      return { role: "tool" as const, content: m.content, tool_call_id: m.tool_call_id };
    }
    if (m.tool_calls) {
      return {
        role: "assistant" as const,
        content: m.content || null,
        tool_calls: m.tool_calls,
      };
    }
    return { role: m.role as "user" | "assistant", content: m.content };
  });
}

async function callApi(messages: ChatMessage[], apiKey: string) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer":
        typeof window !== "undefined" ? window.location.origin : "https://localhost",
      "X-Title": "Clinic Reservation System",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: buildSystemPrompt() },
        ...toApiMessages(messages),
      ],
      tools: TOOLS,
      tool_choice: "auto",
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message ??
        `API 오류 (${res.status})`
    );
  }

  const data = await res.json();
  const choice = data.choices[0].message;
  return {
    content: (choice.content as string) ?? "",
    toolCalls: choice.tool_calls as ToolCall[] | undefined,
  };
}

export async function processConversationTurn(
  messages: ChatMessage[],
  apiKey: string,
  onUpdate: (msgs: ChatMessage[]) => void
): Promise<ChatMessage[]> {
  let current = [...messages];
  const MAX_LOOPS = 6;

  for (let i = 0; i < MAX_LOOPS; i++) {
    const response = await callApi(current, apiKey);

    if (response.toolCalls && response.toolCalls.length > 0) {
      // Add assistant message with tool calls (hidden from UI)
      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}-${i}`,
        role: "assistant",
        content: response.content,
        tool_calls: response.toolCalls,
        timestamp: new Date(),
      };
      current = [...current, assistantMsg];

      // Execute each tool and append results
      for (const tc of response.toolCalls) {
        const result = executeToolCall(tc);
        current = [
          ...current,
          {
            id: `tool-${tc.id}`,
            role: "tool",
            content: result,
            tool_call_id: tc.id,
            timestamp: new Date(),
          },
        ];
      }
      onUpdate(current);
      continue;
    }

    // Final text response
    const finalMsg: ChatMessage = {
      id: `asst-final-${Date.now()}`,
      role: "assistant",
      content: response.content,
      timestamp: new Date(),
    };
    current = [...current, finalMsg];
    onUpdate(current);
    break;
  }

  return current;
}
