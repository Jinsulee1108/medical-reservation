import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "행복의원 AI 예약 시스템",
  description: "AI 기반 진료 예약 관리 플랫폼",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full antialiased font-sans bg-gray-50">{children}</body>
    </html>
  );
}
