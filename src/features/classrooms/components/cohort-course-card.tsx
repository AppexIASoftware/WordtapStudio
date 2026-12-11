"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import {
  Check,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  GripVertical,
  Lock,
  Plus,
  Square,
} from "lucide-react";
import { Course } from "@/features/courses/types";
import { COURSE_GROUP, courseGroup, pendingCourseLabel } from "./course-groups";

interface CohortCourseCardProps {
  course: Course;
  isSelected: boolean;
  selectedLessonIds: string[];
  isExpanded: boolean;
  draggableIndex?: number;
  positionLabel?: number;
  dragDisabled: boolean;
  onToggleCourse: (courseId: string) => void;
  onToggleLesson: (lessonId: string, courseId: string) => void;
  onToggleAllLessonsForCourse: (courseId: string) => void;
  onToggleExpand: (e: React.MouseEvent, courseId: string) => void;
}

export function CohortCourseCard({
  course,
  isSelected,
  selectedLessonIds,
  isExpanded,
  draggableIndex,
  positionLabel,
  dragDisabled,
  onToggleCourse,
  onToggleLesson,
  onToggleAllLessonsForCourse,
  onToggleExpand,
}: CohortCourseCardProps) {
  const isDraggable = draggableIndex !== undefined;
  const { ref, handleRef, isDragging } = useSortable({
    id: course.id,
    index: draggableIndex ?? 0,
    group: "cohort-course-order",
    type: "cohort-course-order",
    accept: "cohort-course-order",
    disabled: dragDisabled || !isDraggable,
  });

  const isPending = courseGroup(course.status) === COURSE_GROUP.PENDING;
  const courseLessons = course.lessons || [];
  const activeLessonsInCourse = courseLessons.filter((l) =>
    selectedLessonIds.includes(l.id)
  ).length;
  const totalWordsInCourse = courseLessons.reduce(
    (acc, l) => acc + (l.items?.length || 0),
    0
  );

  return (
    <div
      ref={isDraggable ? ref : undefined}
      className={`rounded-xl border transition-all ${
        isSelected
          ? "bg-emerald-brand/5 border-emerald-brand/40 border-l-4 border-l-emerald-brand shadow-sm"
          : "bg-canvas border-border-default hover:border-slate-500"
      } ${isDragging ? "relative z-10 shadow-xl ring-1 ring-emerald-brand/50" : ""}`}
    >
      <div
        onClick={() => { if (!isPending || isSelected) onToggleCourse(course.id); }}
        aria-disabled={isPending && !isSelected}
        className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isPending && !isSelected ? "cursor-default" : "cursor-pointer"}`}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-11 shrink-0 flex items-center justify-center -ml-2">
            {isDraggable && (
              <button
                ref={handleRef}
                type="button"
                disabled={dragDisabled}
                aria-label={`Arrastrar ${course.title} para reordenarlo en esta aula`}
                title="Arrastrar para reordenar"
                className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-grab active:cursor-grabbing touch-none disabled:opacity-40"
              >
                <GripVertical className="w-5 h-5" />
              </button>
            )}
          </div>
          <button
            type="button"
            disabled={isPending && !isSelected}
            onClick={(e) => {
              e.stopPropagation();
              if (!isPending || isSelected) onToggleCourse(course.id);
            }}
            aria-pressed={isSelected}
            aria-label={isSelected ? `Quitar ${course.title} del aula` : `Asignar ${course.title} al aula`}
            title={isSelected ? "Quitar del aula" : "Asignar al aula"}
            className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              isSelected
                ? "bg-emerald-brand text-canvas font-bold shadow-sm ring-1 ring-emerald-brand/70 hover:bg-mint-brand cursor-pointer"
                : isPending
                  ? "border border-slate-700 bg-card text-slate-600 cursor-not-allowed"
                  : "border border-slate-500 bg-card text-slate-400 hover:border-emerald-brand hover:text-emerald-brand cursor-pointer"
            }`}
          >
            {isSelected ? (
              positionLabel !== undefined ? (
                <span className="text-sm font-bold leading-none">{positionLabel}</span>
              ) : (
                <Check className="w-5 h-5 stroke-[3]" />
              )
            ) : (
              <Plus className="w-4 h-4" />
            )}
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-sm text-white">{course.title}</h4>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/20 text-emerald-brand border border-emerald-brand/20">
                {course.level}
              </span>
              {course.isDemo && (
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Demo
                </span>
              )}
              {isPending && (
                <span className="text-[11px] text-amber-300 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {pendingCourseLabel(course.status)} · No disponible para estudiantes
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeLessonsInCourse}/{courseLessons.length} lecciones activas • {totalWordsInCourse} palabras • {course.tier === "free" ? "Gratuito" : "Premium"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            type="button"
            onClick={(e) => onToggleExpand(e, course.id)}
            className="px-3 py-2.5 rounded-lg bg-card border border-border-default text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>{isExpanded ? "Ocultar lecciones" : `${isPending ? "Ver" : "Configurar"} lecciones (${courseLessons.length})`}</span>
            {isExpanded ? <ChevronUp className="w-3 h-3 text-emerald-brand" /> : <ChevronDown className="w-3 h-3 text-emerald-brand" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border-default/60 pt-3 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-muted text-[11px] font-semibold">
              {isPending ? "Este curso estará disponible cuando se publique." : "Selecciona las lecciones que recorrerán los alumnos:"}
            </span>
            {isSelected && !isPending && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAllLessonsForCourse(course.id);
                }}
                className="text-[11px] text-emerald-brand hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                {activeLessonsInCourse === courseLessons.length ? (
                  <>
                    <Square className="w-3 h-3" />
                    <span>Deseleccionar todas</span>
                  </>
                ) : (
                  <>
                    <CheckSquare className="w-3 h-3" />
                    <span>Seleccionar todas</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {courseLessons.map((l, lIdx) => {
              const isLessonActive = selectedLessonIds.includes(l.id);
              const lessonWords = l.items || [];

              return (
                <div
                  key={l.id || lIdx}
                  onClick={() => {
                    if (isPending) return;
                    if (!isSelected) onToggleCourse(course.id);
                    onToggleLesson(l.id, course.id);
                  }}
                  className={`p-3 rounded-xl border text-left ${isPending ? "cursor-default" : "cursor-pointer"} transition-all space-y-1.5 ${
                    isLessonActive && isSelected
                      ? "bg-emerald-brand/10 border-emerald-brand/40 text-white"
                      : "bg-card border-border-default text-slate-400 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-200">
                      L{lIdx + 1}: {l.title}
                    </span>
                    <div
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center ${
                        isLessonActive && isSelected
                          ? "bg-emerald-brand text-canvas"
                          : "border border-slate-600"
                      }`}
                    >
                      {isLessonActive && isSelected && (
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      )}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-muted">
                    {l.duration || "15 min"} • {lessonWords.length} palabras clave
                  </p>
                  {lessonWords.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {lessonWords.slice(0, 4).map((it, iIdx) => (
                        <span
                          key={it.id || iIdx}
                          className="px-1.5 py-0.2 rounded bg-black/30 border border-border-default/60 text-slate-300 font-mono text-[9px]"
                        >
                          {it.en}
                        </span>
                      ))}
                      {lessonWords.length > 4 && (
                        <span className="text-[9px] text-slate-muted self-center">
                          +{lessonWords.length - 4} más
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
