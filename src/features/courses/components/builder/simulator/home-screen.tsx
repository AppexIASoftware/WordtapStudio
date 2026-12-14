"use client";

import { useState } from "react";
import { ArrowLeft, Bell, BookOpen, ChevronRight, Lock, Search, User, Zap } from "lucide-react";
import { Course, Lesson } from "@/features/courses/types";

interface HomeScreenProps {
  course: Course;
  currentLesson: Lesson;
  simTier: "free" | "premium";
  totalCards: number;
  totalMinutes: number;
  progressPct: number;
  onSelectLesson: (lessonId: string) => void;
}

export function HomeScreen({
  course,
  currentLesson,
  simTier,
  totalCards,
  totalMinutes,
  progressPct,
  onSelectLesson,
}: HomeScreenProps) {
  const [showCourseLessons, setShowCourseLessons] = useState(false);

  const isPaidCourse = course.tier === "subscription" || course.price > 0;
  const isCourseLocked = simTier === "free" && isPaidCourse;
  const durationLabel = totalMinutes > 0 ? `${totalMinutes} min` : `${Math.max(course.lessons.length, 1) * 15} min`;

  if (showCourseLessons) {
    return (
      <div className="h-full flex flex-col bg-[#F8FAFC] overflow-y-auto text-[#0F172A]">
        <div className="bg-[#00A86B] pt-[10.5cqw] px-[5cqw] pb-[4.2cqw] rounded-b-[26px] shadow-[0_4px_12px_rgba(0,168,107,0.18)] shrink-0 text-white space-y-[2.2cqw]">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowCourseLessons(false)}
              aria-label="Volver a cursos"
              className="w-[8cqw] h-[8cqw] rounded-[10px] bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <ArrowLeft className="w-[4cqw] h-[4cqw]" />
            </button>
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[2.6cqw] font-extrabold">
              {`${course.lessons.length} ${course.lessons.length === 1 ? "lección" : "lecciones"}`}
            </span>
          </div>
          <div>
            <h2 className="text-[4.8cqw] font-black tracking-tight leading-tight">{course.title}</h2>
            {course.description && (
              <p className="text-[2.8cqw] font-medium text-white/90 mt-0.5 line-clamp-2">{course.description}</p>
            )}
          </div>
        </div>

        <div className="px-[4.5cqw] pt-[3.4cqw] pb-[10cqw] space-y-[2.4cqw]">
          <div className="flex items-center justify-between">
            <h4 className="text-[3.6cqw] font-black text-[#0F172A]">Lecciones del curso</h4>
            <span className="text-[2.7cqw] font-bold text-[#64748B]">{durationLabel}</span>
          </div>

          {course.lessons.map((les, idx) => {
            const isLessonLocked = simTier === "free" && (les.tier === "premium" || isPaidCourse);
            return (
              <button
                key={les.id}
                type="button"
                onClick={() => onSelectLesson(les.id)}
                className="w-full p-[3.2cqw] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm flex items-center gap-[2.8cqw] text-left hover:border-[#00A86B] transition-colors cursor-pointer"
              >
                <span className="w-[8cqw] h-[8cqw] shrink-0 rounded-xl bg-[#D1FAE5] text-[#00A86B] flex items-center justify-center text-[3.4cqw] font-black">
                  {idx + 1}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[3.4cqw] font-extrabold text-[#0F172A] truncate">{les.title}</span>
                  <span className="block text-[2.7cqw] text-[#64748B] truncate">
                    {`${les.items.length} tarjetas${les.duration ? ` · ${les.duration}` : ""}`}
                  </span>
                </span>
                {isLessonLocked ? (
                  <Lock className="w-[3.6cqw] h-[3.6cqw] text-amber-500 shrink-0" />
                ) : (
                  <ChevronRight className="w-[3.8cqw] h-[3.8cqw] text-[#00A86B] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-y-auto text-[#0F172A]">
      <div className="bg-[#00A86B] pt-[10.5cqw] px-[5cqw] pb-[4.2cqw] rounded-b-[26px] shadow-[0_4px_12px_rgba(0,168,107,0.18)] flex-shrink-0 text-white space-y-[3.2cqw]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[5.4cqw] font-black tracking-[-0.3px] leading-tight">WordTap</h2>
            <p className="text-[2.9cqw] font-medium text-white/90 mt-0.5">Aprende inglés cada día</p>
          </div>
          <div className="flex items-center gap-[1.8cqw] shrink-0">
            <span className="w-[8.2cqw] h-[8.2cqw] rounded-[2.4cqw] bg-white/[0.18] border border-white/20 flex items-center justify-center">
              <Search className="w-[4cqw] h-[4cqw]" strokeWidth={2.2} />
            </span>
            <span className="relative w-[8.2cqw] h-[8.2cqw] rounded-[2.4cqw] bg-white/[0.18] border border-white/20 flex items-center justify-center">
              <Bell className="w-[4cqw] h-[4cqw]" strokeWidth={2.2} />
              <span className="absolute -top-[0.8cqw] -right-[0.8cqw] w-[3.4cqw] h-[3.4cqw] rounded-full bg-[#EF4444] border border-[#00A86B] text-[2cqw] font-black flex items-center justify-center">
                2
              </span>
            </span>
            <span className="w-[8.2cqw] h-[8.2cqw] rounded-[2.4cqw] bg-white/[0.18] border border-white/20 flex items-center justify-center">
              <User className="w-[4cqw] h-[4cqw]" strokeWidth={2.2} />
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-[2cqw] text-center">
          <div className="bg-white/[0.18] border border-white/15 rounded-[16px] py-[2.2cqw]">
            <span className="block text-[4.5cqw] font-black text-white leading-tight">{totalCards}</span>
            <span className="block text-[2.6cqw] font-bold text-white/90 mt-0.5">Palabras</span>
          </div>
          <div className="bg-white/[0.18] border border-white/15 rounded-[16px] py-[2.2cqw]">
            <span className="block text-[4.5cqw] font-black text-white leading-tight">
              {simTier === "premium" ? "7" : "3"}
            </span>
            <span className="block text-[2.6cqw] font-bold text-white/90 mt-0.5">Días seguidos</span>
          </div>
          <div className="bg-white/[0.18] border border-white/15 rounded-[16px] py-[2.2cqw]">
            <span className="block text-[4.5cqw] font-black text-white leading-tight">100%</span>
            <span className="block text-[2.6cqw] font-bold text-white/90 mt-0.5">Precisión</span>
          </div>
        </div>
      </div>

      <div className="px-[4.5cqw] pt-[3cqw] pb-[10cqw] space-y-[3cqw]">
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-[18px] p-[3.4cqw] flex items-end justify-between gap-2">
          <div className="flex-1 min-w-0 space-y-0.5">
            <p className="flex items-center gap-1 text-[2.6cqw] font-extrabold uppercase tracking-wide text-[#047857]">
              <Zap className="w-[2.8cqw] h-[2.8cqw] fill-current" /> Repaso inteligente
            </p>
            <p className="text-[3.5cqw] font-extrabold text-[#0F172A] leading-tight">
              {`${currentLesson.items.length} tarjetas para afianzar`}
            </p>
            <p className="text-[2.8cqw] text-[#475569]">Refuerza el vocabulario de esta lección</p>
          </div>
          <span className="shrink-0 bg-[#00A86B] rounded-[12px] px-[3cqw] py-[2cqw] text-[3cqw] font-extrabold text-white select-none">
            Repasar
          </span>
        </div>

        <div className="space-y-[2cqw]">
          <div className="flex items-center justify-between">
            <h4 className="text-[3.6cqw] font-black text-[#0F172A]">Cursos disponibles</h4>
            <span className="text-[2.6cqw] font-bold text-[#64748B]">1 curso</span>
          </div>

          <button
            type="button"
            onClick={() => setShowCourseLessons(true)}
            className={`w-full p-[3.2cqw] rounded-[18px] bg-white border border-[#E2E8F0] shadow-sm flex items-center gap-[2.8cqw] text-left hover:border-[#00A86B] transition-colors cursor-pointer ${
              isCourseLocked ? "opacity-85" : ""
            }`}
          >
            <span className="w-[10cqw] h-[10cqw] shrink-0 rounded-[12px] bg-[#D1FAE5] text-[#00A86B] flex items-center justify-center">
              <BookOpen className="w-[4.8cqw] h-[4.8cqw]" />
            </span>
            <span className="flex-1 min-w-0 space-y-1">
              <span className="flex items-center gap-1 flex-wrap">
                {course.level && (
                  <span className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569] text-[2.3cqw] font-extrabold">
                    {course.level}
                  </span>
                )}
                <span
                  className={`px-1.5 py-0.5 rounded text-[2.3cqw] font-extrabold ${
                    simTier === "premium" || isPaidCourse
                      ? "bg-[#FEF3C7] text-[#B45309]"
                      : "bg-[#D1FAE5] text-[#047857]"
                  }`}
                >
                  {simTier === "premium" || isPaidCourse ? "PRO" : "Gratis"}
                </span>
              </span>
              <span className="block text-[3.4cqw] font-extrabold text-[#0F172A] truncate">{course.title}</span>
              <span className="block text-[2.6cqw] text-[#64748B] truncate">
                {`${course.lessons.length} ${course.lessons.length === 1 ? "lección" : "lecciones"} • ${durationLabel} • ${totalCards} palabras`}
              </span>
              <span className="flex items-center gap-2 pt-0.5">
                <span className="flex-1 h-[4px] bg-[#E2E8F0] rounded-full overflow-hidden">
                  <span className="block h-full bg-[#00A86B] rounded-full" style={{ width: `${progressPct}%` }} />
                </span>
                <span className="text-[2.4cqw] font-bold text-[#64748B]">
                  {progressPct > 0 ? `${progressPct}%` : "Por comenzar"}
                </span>
              </span>
            </span>
            {isCourseLocked ? (
              <Lock className="w-[3.8cqw] h-[3.8cqw] text-[#D97706] shrink-0" />
            ) : (
              <ChevronRight className="w-[4cqw] h-[4cqw] text-[#00A86B] shrink-0" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
