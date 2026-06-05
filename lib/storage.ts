"use client";

import { Appointment } from "./types";

const APPOINTMENTS_KEY = "medical_appointments_v1";
const API_KEY_KEY = "openrouter_api_key";

export function getAppointments(): Appointment[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(APPOINTMENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveAppointments(appointments: Appointment[]): void {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
}

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(API_KEY_KEY) ?? process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ?? "";
}

export function saveApiKey(key: string): void {
  localStorage.setItem(API_KEY_KEY, key);
}

export function clearApiKey(): void {
  localStorage.removeItem(API_KEY_KEY);
}
