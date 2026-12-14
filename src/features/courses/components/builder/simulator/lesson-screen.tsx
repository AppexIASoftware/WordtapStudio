"use client";

import { ArrowLeft, CheckCircle2, Gamepad2, Lightbulb, Lock, Pin, Volume2 } from "lucide-react";
import { Lesson } from "@/features/courses/types";

interface LessonScreenProps {
  lesson: Lesson;
  isPaidCourse: boolean;
  simTier: "free" | "premium";
  progressPct: number;
  isCompleted: boolean;
  onGoHome: () => void;
  onStartGame: () => void;
  onToggleCompleted: () => void;
  onSpeak: (text: string) => void;
}

// Espejo de la limpieza de notas de la app (LessonItemCard): sin tecnicismos internos ni duplicados del ejemplo.
function cleanSimulatorNote(note?: string, example?: string): string | null {
  if (!note) return null;
  const trimmed = note.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower.includes("content vault") || lower.includes("importado") || trimmed === example?.trim()) {
    return null;
  }
  return trimmed;
}

export function LessonScreen({
  lesson,
  isPaidCourse,
  simTier,
  progressPct,
  isCompleted,
  onGoHome,
  onStartGame,
  onToggleCompleted,
  onSpeak,
}: LessonScreenProps) {
  const sectionTitle = lesson.sectionTitle?.trim() || "Tarjetas de estudio";
  const isLocked = simTier === "free" && (lesson.tier === "premium" || isPaidCourse);

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-hidden text-[#0F172A]">
      <div className="bg-[#00A86B] pt-[10cqw] px-[3.8cqw] pb-[3cqw] rounded-b-[20px] shadow-[0_3px_8px_rgba(0,168,107,0.16)] flex-shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Volver"
            className="w-[8cqw] h-[8cqw] rounded-[10px] bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[4cqw] h-[4cqw]" />
          </button>

          <div className="flex-1 min-w-0">
            <h2 className="text-[4.1cqw] font-black text-white tracking-[-0.2px] leading-tight truncate">
              {lesson.title}
            </h2>
            {lesson.subtitle && (
              <p className="text-[2.7cqw] font-medium text-white/90 truncate mt-0.5">{lesson.subtitle}</p>
            )}
          </div>

          <span className="shrink-0 px-[2.4cqw] py-[1cqw] rounded-full bg-white/20 text-[2.7cqw] font-extrabold text-white">
            {isCompleted ? `Completada · ${progressPct}%` : `${lesson.items.length} tarjetas`}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-[4.7cqw] pt-3 pb-14 space-y-2.5">
        {isLocked && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-center gap-2.5 text-amber-900">
            <Lock size={15} className="text-amber-600 shrink-0" />
            <p className="text-[3cqw] font-bold leading-snug">
              Lección Premium: en plan Free el estudiante verá el bloqueo de suscripción.
            </p>
          </div>
        )}
        {lesson.intro?.trim() && (
          <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-[4cqw] shadow-sm space-y-1.5">
            <span className="inline-block bg-[#DCFCE7] border border-[#A7F3D0] rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#047857]">
              OBJETIVO DE LA LECCIÓN
            </span>
            <p className="text-[3.2cqw] font-medium leading-relaxed text-[#1E293B]">{lesson.intro}</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-1 gap-2">
          <h4 className="text-[3.8cqw] font-black text-[#0F172A] truncate">{sectionTitle}</h4>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[2.8cqw] font-bold text-[#64748B]">{`${lesson.items.length} tarjetas`}</span>
            {lesson.items.length >= 2 && (
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#05B075] text-[2.6cqw] font-extrabold cursor-pointer"
              >
                <Gamepad2 className="w-[2.8cqw] h-[2.8cqw]" />
                <span>1 juego</span>
              </button>
            )}
          </div>
        </div>

        {lesson.items.length === 0 ? (
          <p className="text-base font-black text-[#0F172A] pt-2">
            No hay tarjetas disponibles para esta lección.
          </p>
        ) : (
          lesson.items.map((st, idx) => {
            const cleanNote = cleanSimulatorNote(st.note, st.example);
            return (
              <div
                key={st.id}
                className="rounded-[18px] bg-white border border-[#E2E8F0] shadow-sm p-[4cqw] space-y-2"
              >
                <div className="flex items-center gap-3">
                  {st.ipa?.trim() ? (
                    <span className="shrink-0 min-w-[44px] h-[34px] px-2 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center text-xs font-extrabold">
                      {st.ipa}
                    </span>
                  ) : (
                    <span className="w-[34px] h-[34px] shrink-0 rounded-xl bg-[#D1FAE5] text-[#00A86B] flex items-center justify-center text-sm font-black">
                      {idx + 1}
                    </span>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <span className="text-[4.2cqw] font-black text-[#0F172A] tracking-[-0.2px] leading-tight truncate">
                      {st.en}
                    </span>
                    {st.es && <span className="text-[3.5cqw] font-bold text-[#00A86B] leading-tight">{st.es}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSpeak(st.en)}
                    aria-label={`Escuchar pronunciación de ${st.en}`}
                    className="w-[34px] h-[34px] shrink-0 rounded-xl bg-[#F0FDF4] border border-[#D1FAE5] text-[#00A86B] flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
                {st.example && (
                  <p className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-xl px-3 py-2 text-[3.2cqw] italic font-medium leading-relaxed text-[#334155]">
                    {st.example}
                  </p>
                )}
                {cleanNote && (
                  <p className="flex items-start gap-1.5 pt-0.5 text-[3cqw] font-semibold text-[#64748B]">
                    {st.noteType === "pin" ? (
                      <Pin size={13} className="text-[#EF4444] shrink-0 mt-px" />
                    ) : (
                      <Lightbulb size={14} className="text-[#F59E0B] shrink-0 mt-px" />
                    )}
                    <span>{cleanNote}</span>
                  </p>
                )}
              </div>
            );
          })
        )}

        <div className="space-y-2 pt-1">
          {lesson.items.length >= 2 && (
            <button
              type="button"
              onClick={onStartGame}
              className="w-full py-2.5 rounded-2xl bg-[#00A86B] hover:bg-[#008756] text-white text-[3.5cqw] font-extrabold shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Gamepad2 className="w-[4cqw] h-[4cqw]" />
              <span>Iniciar práctica</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCompleted}
            className={`w-full py-2 rounded-2xl border text-[3.2cqw] font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              isCompleted
                ? "bg-[#064E3B] border-[#064E3B] text-white"
                : "bg-white border-[#CBD5E1] text-[#334155] hover:border-[#00A86B]"
            }`}
          >
            <CheckCircle2 className="w-[3.6cqw] h-[3.6cqw]" />
            <span>{isCompleted ? "Lección completada · Repasar" : "Marcar como completada"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
