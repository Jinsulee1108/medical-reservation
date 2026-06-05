export type Department =
  | "내과"
  | "정형외과"
  | "피부과"
  | "소아과"
  | "산부인과"
  | "안과";

export interface Doctor {
  id: string;
  name: string;
  department: Department;
  availableDays: number[]; // 0=Sun 1=Mon ... 6=Sat
  specialties: string[];
}

export interface TimeSlot {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  doctorId: string;
  doctorName: string;
  department: Department;
}

export interface Appointment {
  id: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: Department;
  date: string;
  time: string;
  symptoms: string;
  status: "confirmed" | "cancelled";
  createdAt: string;
}

export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  tool_call_id?: string;
  tool_calls?: ToolCall[];
  timestamp: Date;
  isStreaming?: boolean;
}
