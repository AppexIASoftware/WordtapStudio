"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Sparkles, CheckCircle2, RefreshCw, Users } from "lucide-react";
import { ClassroomCourseOption, StumbleItem } from "@/features/classrooms/types";
import { STUMBLE_THRESHOLD_OPTIONS } from "@/features/reinforcement/constants";
import { CollapseToggleButton } from "@/features/reinforcement/components/collapse-toggle-button";
import { usePersistedCollapse } from "@/hooks/use-persisted-collapse";
import { getClassroomStumblesApi } from "@/services/api/classroom";

interface CohortStumbleCardsProps {
  classroomId: string;
  stumbles: StumbleItem[];
  courses: ClassroomCourseOption[];
  studentsCount: number;
  isDemo?: boolean;
  onOpenReinforcement: (filters: { courseId: string; minFail: number }) => void;
}

export function CohortStumbleCards({
  classroomId,
  stumbles: initialStumbles,
  courses,
  studentsCount,
  isDemo = false,
  onOpenReinforcement,
}: CohortStumbleCardsProps) {
  const [stumbles, setStumbles] = useState<StumbleItem[]>(initialStumbles);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [minFail, setMinFail] = useState<number>(40);
  const [isLoading, setIsLoading] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [isCollapsed, toggleCollapsed] = usePersistedCollapse("wordtap_ui_collapsed_teacher_stumbles");

  useEffect(() => {
    if (!classroomId || isDemo || initialStumbles.length > 0) return;
    let cancelled = false;
    getClassroomStumblesApi(classroomId, { minFail: -1 }).then((res) => {
      if (cancelled || res.error || !res.data || res.data.length === 0) return;
      setStumbles(res.data);
      setMinFail(-1);
      setFallbackActive(true);
    });
    return () => {
      cancelled = true;
    };
  }, [classroomId, isDemo, initialStumbles.length]);

  const fetchFiltered = async (nextCourseId: string, nextMinFail: number) => {
    if (!classroomId || isDemo) return;
    setIsLoading(true);
    setFilterError(null);
    setFallbackActive(false);
    const res = await getClassroomStumblesApi(classroomId, {
      courseId: nextCourseId || undefined,
      minFail: nextMinFail,
    });
    setIsLoading(false);
    if (res.error || !res.data) {
      setFilterError(res.error || "No se pudo actualizar el diagnóstico del aula.");
      return;
    }
    setStumbles(res.data);
  };

  const handleCourseChange = (nextCourseId: string) => {
    setSelectedCourseId(nextCourseId);
    void fetchFiltered(nextCourseId, minFail);
  };

  const handleMinFailChange = (nextMinFail: number) => {
    setMinFail(nextMinFail);
    void fetchFiltered(selectedCourseId, nextMinFail);
  };

  return (
    <div className="p-5 rounded-2xl bg-card border border-amber-500/30 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
              <span>Diagnóstico Pedagógico del Aula: Términos Críticos</span>
              {isCollapsed && (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-canvas border border-border-default text-amber-300">
                  {stumbles.length} término{stumbles.length === 1 ? "" : "s"}
                </span>
              )}
              {isDemo && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Demo
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-muted">
              Datos SM-2 reales calculados sobre los {studentsCount} alumno(s) inscritos en los cursos del aula.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            disabled={isDemo}
            onClick={() => onOpenReinforcement({ courseId: selectedCourseId, minFail })}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer flex-shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generar Sesión de Refuerzo</span>
          </button>
          <CollapseToggleButton
            collapsed={isCollapsed}
            onToggle={toggleCollapsed}
          />
        </div>
      </div>

      {!isCollapsed && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border-default/60">
        <div className="flex flex-wrap items-center gap-2">
          {courses.length > 0 && (
            <select
              aria-label="Filtrar diagnóstico por curso del aula"
              value={selectedCourseId}
              disabled={isLoading}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-amber-400"
            >
              <option value="">Todos los cursos del aula ({courses.length})</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-1 bg-canvas border border-border-default rounded-xl p-0.5">
            {STUMBLE_THRESHOLD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={isLoading}
                onClick={() => handleMinFailChange(opt.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  minFail === opt.value
                    ? "bg-amber-500/20 text-amber-300 font-bold"
                    : "text-slate-muted hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={isLoading || isDemo}
          onClick={() => void fetchFiltered(selectedCourseId, minFail)}
          className="px-2.5 py-1.5 rounded-xl bg-canvas border border-border-default text-[11px] text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {filterError && (
        <p className="text-xs text-rose-400">{filterError}</p>
      )}
      {fallbackActive && (
        <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-1.5">
          Sin términos ≥ 40% en esta aula; mostrando términos con dificultad activa (&lt;40%).
        </p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((slot) => (
            <div key={slot} className="h-20 rounded-xl bg-canvas border border-border-default animate-pulse" />
          ))}
        </div>
      ) : stumbles.length === 0 ? (
        <div className="p-4 rounded-xl bg-canvas border border-border-default flex items-center gap-2.5 text-xs text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-brand flex-shrink-0" />
          <span>
            {minFail >= 40
              ? "Sin términos críticos ≥ 40% en esta vista. Prueba bajar el umbral a ≥ 20% o 'Con dificultad'."
              : "No hay términos con dificultad registrados para el filtro seleccionado."}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          {stumbles.map((st) => (
            <div
              key={`${st.itemKind || "term"}-${st.itemId || st.term}`}
              className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white truncate">{st.term}</span>
                <span className="text-rose-400 font-bold text-[10px] shrink-0">
                  {st.failRate} Fallos
                </span>
              </div>
              <p className="text-[10px] text-slate-muted leading-relaxed">{st.desc}</p>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                {typeof st.affectedStudents === "number" && st.affectedStudents > 0 ? (
                  <span className="inline-flex items-center gap-1 text-amber-300/90">
                    <Users className="w-3 h-3" />
                    {st.affectedStudents} alumno(s)
                  </span>
                ) : (
                  <span />
                )}
                {st.courseTitle && (
                  <span className="truncate max-w-[150px] text-slate-500">{st.courseTitle}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
