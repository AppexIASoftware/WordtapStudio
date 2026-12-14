"use client";

import { BookOpen, Bot, Gamepad2, Users } from "lucide-react";

const TABS = [
  { id: "learn", label: "Aprender", Icon: BookOpen, isActive: true },
  { id: "games", label: "Juegos", Icon: Gamepad2, isActive: false },
  { id: "classrooms", label: "Aulas", Icon: Users, isActive: false },
  { id: "tutor", label: "Tutor IA", Icon: Bot, isActive: false },
] as const;

export function BottomTabBar() {
  return (
    <div
      aria-hidden="true"
      className="shrink-0 bg-white border-t border-[#E2E8F0] px-[2cqw] pt-[2cqw] pb-[4.2cqw] grid grid-cols-4 gap-1 pointer-events-none select-none"
    >
      {TABS.map(({ id, label, Icon, isActive }) => (
        <div
          key={id}
          className={`flex flex-col items-center justify-center gap-[0.8cqw] py-[1cqw] rounded-xl ${
            isActive ? "text-[#00A86B]" : "text-[#64748B]"
          }`}
        >
          <Icon className="w-[4.6cqw] h-[4.6cqw]" strokeWidth={isActive ? 2.4 : 1.9} />
          <span className={`text-[2.4cqw] leading-none ${isActive ? "font-extrabold" : "font-semibold"}`}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
