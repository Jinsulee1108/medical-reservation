import { format, addDays, parseISO, getDay } from "date-fns";
import { Appointment, Department, TimeSlot } from "./types";
import { DOCTORS } from "./doctors";
import { getAppointments, saveAppointments } from "./storage";

const WEEKDAY_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30",
];
const SATURDAY_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
];

export function getAvailableSlots(
  department?: Department,
  preferredDate?: string,
  daysToSearch = 14
): TimeSlot[] {
  const booked = getAppointments();
  const slots: TimeSlot[] = [];

  const startDate = preferredDate
    ? parseISO(preferredDate)
    : addDays(new Date(), 1);

  const doctors = department
    ? DOCTORS.filter((d) => d.department === department)
    : DOCTORS;

  for (let i = 0; i < daysToSearch; i++) {
    const date = addDays(startDate, i);
    const dow = getDay(date);
    if (dow === 0) continue; // skip Sunday

    const dateStr = format(date, "yyyy-MM-dd");
    const times = dow === 6 ? SATURDAY_SLOTS : WEEKDAY_SLOTS;

    for (const doctor of doctors) {
      if (!doctor.availableDays.includes(dow)) continue;

      for (const time of times) {
        const taken = booked.some(
          (a) =>
            a.doctorId === doctor.id &&
            a.date === dateStr &&
            a.time === time &&
            a.status !== "cancelled"
        );
        if (!taken) {
          slots.push({
            date: dateStr,
            time,
            doctorId: doctor.id,
            doctorName: doctor.name,
            department: doctor.department,
          });
        }
      }
    }
  }
  return slots;
}

export function bookAppointment(
  patientName: string,
  doctorId: string,
  date: string,
  time: string,
  symptoms: string
): Appointment | null {
  const doctor = DOCTORS.find((d) => d.id === doctorId);
  if (!doctor) return null;

  const appointments = getAppointments();
  const conflict = appointments.find(
    (a) =>
      a.doctorId === doctorId &&
      a.date === date &&
      a.time === time &&
      a.status !== "cancelled"
  );
  if (conflict) return null;

  const apt: Appointment = {
    id: `apt-${Date.now()}`,
    patientName,
    doctorId,
    doctorName: doctor.name,
    department: doctor.department,
    date,
    time,
    symptoms,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  saveAppointments([...appointments, apt]);
  return apt;
}

export function cancelAppointment(appointmentId: string): boolean {
  const appointments = getAppointments();
  const idx = appointments.findIndex((a) => a.id === appointmentId);
  if (idx === -1) return false;
  appointments[idx].status = "cancelled";
  saveAppointments(appointments);
  return true;
}

export function getUpcomingAppointments(): Appointment[] {
  const today = format(new Date(), "yyyy-MM-dd");
  return getAppointments()
    .filter((a) => a.date >= today && a.status === "confirmed")
    .sort((a, b) =>
      a.date !== b.date
        ? a.date.localeCompare(b.date)
        : a.time.localeCompare(b.time)
    );
}
