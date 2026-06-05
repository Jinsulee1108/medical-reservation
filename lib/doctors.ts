import { Doctor } from "./types";

export const DOCTORS: Doctor[] = [
  {
    id: "d1",
    name: "김민준",
    department: "내과",
    availableDays: [1, 2, 4], // Mon, Tue, Thu
    specialties: ["소화기내과", "호흡기내과", "고혈압·당뇨"],
  },
  {
    id: "d2",
    name: "이서연",
    department: "정형외과",
    availableDays: [1, 3, 5], // Mon, Wed, Fri
    specialties: ["척추질환", "관절치료", "스포츠손상"],
  },
  {
    id: "d3",
    name: "박지호",
    department: "피부과",
    availableDays: [2, 4, 5], // Tue, Thu, Fri
    specialties: ["여드름·피부관리", "알레르기", "피부양성종양"],
  },
  {
    id: "d4",
    name: "최유나",
    department: "소아과",
    availableDays: [1, 2, 3, 4, 5], // Mon–Fri
    specialties: ["소아감염", "성장발달", "알레르기·천식"],
  },
  {
    id: "d5",
    name: "정하은",
    department: "산부인과",
    availableDays: [1, 2, 3, 4], // Mon–Thu
    specialties: ["산전관리", "부인과질환", "갱년기치료"],
  },
  {
    id: "d6",
    name: "강도현",
    department: "안과",
    availableDays: [2, 3, 5], // Tue, Wed, Fri
    specialties: ["시력교정상담", "백내장·녹내장", "망막질환"],
  },
];
