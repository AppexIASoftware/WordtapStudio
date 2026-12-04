"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Check,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import {
  ApiReinforceResult,
  ApiReinforceTermInput,
} from "@/services/api/admin-diagnostics";
import {
  CEFR_FILTER_LEVELS,
  ReinforceStumbleOption,
  STUMBLE_THRESHOLD_OPTIONS,
} from "../constants";
import { ReinforceCampaignPanel } from "./reinforce-campaign-panel";

export interface BulkReinforceLoadResult {
  terms: ReinforceStumbleOption[];
  courses: Array<{ id: string; title: string }>;
  targetCounts?: { all: number; struggling: number };
  threshold?: number;
  automationSummary?: string | null;
  error?: string | null;
}

interface BulkReinforceWorkspaceProps {
  mode: "classroom" | "global";
  title: string;
  subtitle: string;
  badge?: string;
  backHref: string;
  backLabel?: string;
  initialCourseId?: string;
  initialLevel?: string;
  initialMinFail?: number;
  supportsLevelFilter?: boolean;
  defaultTarget?: "all" | "struggling";
  loadData: (filters: {
    courseId: string;
    level: string;
    minFail?: number;
  }) => Promise<BulkReinforceLoadResult>;
  onLaunch: (payload: {
    terms: ApiReinforceTermInput[];
    course_id?: string;
    level?: string;
    target: "all" | "struggling";
    game_key: string;
    title: string;
    message: string;
  }) => Promise<{ data: ApiReinforceResult | null; error: string | null }>;
}

/** Unified 2-column SM-2 group/global reinforcement workspace shared across Teacher, Admin, and Moderator. */
export function BulkReinforceWorkspace({
  mode,
  title,
  subtitle,
  badge,
  backHref,
  backLabel = "Volver",
  initialCourseId = "",
  initialLevel = "",
  initialMinFail,
  supportsLevelFilter = false,
  defaultTarget = "all",
  loadData,
  onLaunch,
}: BulkReinforceWorkspaceProps) {
  const [stumbles, setStumbles] = useState<ReinforceStumbleOption[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [targetCounts, setTargetCounts] = useState<{ all: number; struggling: number } | null>(null);
  const [automationSummary, setAutomationSummary] = useState<string | null>(null);
  const [selectedTerms, setSelectedTerms] = useState<string[]>([]);
  const [courseId, setCourseId] = useState(initialCourseId);
  const [level, setLevel] = useState(initialLevel);
  const [minFail, setMinFail] = useState<number>(initialMinFail ?? 40);
  const [selectedGame, setSelectedGame] = useState("match");
  const [targetAudience, setTargetAudience] = useState<"all" | "struggling">(defaultTarget);
  const [targetDuration, setTargetDuration] = useState("5");
  const [customMessage, setCustomMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<ApiReinforceResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setIsLoading(true);
      setError(null);
      setFallbackNote(null);
      let res = await loadData({
        courseId: initialCourseId,
        level: initialLevel,
        minFail: initialMinFail,
      });
      if (cancelled) return;

      let resolvedMinFail = typeof res.threshold === "number" ? res.threshold : 40;
      if (!res.error && res.terms.length === 0 && initialMinFail === undefined) {
        const fallbackRes = await loadData({
          courseId: initialCourseId,
          level: initialLevel,
          minFail: -1,
        });
        if (cancelled) return;
        if (!fallbackRes.error && fallbackRes.terms.length > 0) {
          res = fallbackRes;
          resolvedMinFail = -1;
          setFallbackNote(
            "Sin términos críticos ≥ 40% en esta vista; mostrando términos marcados Con dificultad."
          );
        }
      }

      if (res.error) {
        setError(res.error);
      } else {
        setStumbles(res.terms);
        setCourses(res.courses);
        setTargetCounts(res.targetCounts ?? null);
        setAutomationSummary(res.automationSummary ?? null);
        setMinFail(initialMinFail ?? resolvedMinFail);
        setSelectedTerms(res.terms.map((t) => t.term));
      }
      setIsLoading(false);
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [initialCourseId, initialLevel, initialMinFail, loadData]);

  const reload = async (nextCourseId: string, nextLevel: string, nextMinFail: number) => {
    setIsFiltering(true);
    setError(null);
    setFallbackNote(null);
    const res = await loadData({
      courseId: nextCourseId,
      level: nextLevel,
      minFail: nextMinFail,
    });
    setIsFiltering(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setStumbles(res.terms);
    if (res.courses.length > 0) setCourses(res.courses);
    setTargetCounts(res.targetCounts ?? null);
    setAutomationSummary(res.automationSummary ?? null);
    setSelectedTerms(res.terms.map((t) => t.term));
  };

  const toggleTerm = (term: string) => {
    setSelectedTerms((prev) =>
      prev.includes(term) ? prev.filter((t) => t !== term) : [...prev, term]
    );
  };

  const handleLaunch = async () => {
    if (selectedTerms.length === 0) {
      setError("Selecciona al menos un término para programar el refuerzo.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    setSuccessResult(null);

    const selectedItems = stumbles
      .filter((s) => selectedTerms.includes(s.term))
      .map((s) => ({
        term: s.term,
        item_id: s.itemId,
        item_kind: s.itemKind,
      }));

    const res = await onLaunch({
      terms: selectedItems.length > 0 ? selectedItems : selectedTerms.map((term) => ({ term })),
      course_id: courseId || undefined,
      level: level || undefined,
      target: targetAudience,
      game_key: selectedGame,
      title: `Refuerzo Express (${targetDuration} min) — ${title}`,
      message:
        customMessage.trim() ||
        `Se programaron ${selectedTerms.length} término(s) críticos para repasar hoy.`,
    });

    setIsSubmitting(false);
    if (res.error || !res.data) {
      setError(res.error || "No se pudo programar la sesión de refuerzo.");
      return;
    }
    setSuccessResult(res.data);
  };

  const allAudienceLabel =
    targetCounts !== null
      ? mode === "classroom"
        ? `Toda el aula (${targetCounts.all} · solo sus términos)`
        : `Todos del filtro (${targetCounts.all} · solo sus términos)`
      : mode === "classroom"
      ? "Toda el aula (solo sus términos)"
      : "Todos los activos (solo sus términos)";
  const strugglingLabel =
    targetCounts !== null
      ? `Solo con fallos / <75% (${targetCounts.struggling})`
      : "Solo con fallos / <75%";

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-default">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="w-9 h-9 rounded-xl bg-card border border-border-default hover:border-emerald-brand/50 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            title={backLabel}
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Sesión de Refuerzo Express</span>
              </h1>
              {badge && (
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-brand/15 text-emerald-brand border border-emerald-brand/30">
                  {badge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-muted">{subtitle}</p>
          </div>
        </div>

        <Link
          href={backHref}
          className="px-3.5 py-2 rounded-xl bg-card border border-border-default text-xs font-semibold text-slate-300 hover:text-white transition-colors self-start sm:self-auto"
        >
          {backLabel}
        </Link>
      </div>

      {automationSummary && (
        <div className="px-4 py-3 rounded-xl bg-card border border-border-default flex items-center gap-2.5 text-xs text-slate-300">
          <Bot className="w-4 h-4 text-purple-400 shrink-0" />
          <span>{automationSummary}</span>
        </div>
      )}

      {successResult && (
        <div className="p-4 rounded-2xl bg-emerald-brand/10 border border-emerald-brand/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-brand shrink-0" />
            <span>
              Refuerzo enviado a <strong>{successResult.students_affected}</strong> alumno(s),{" "}
              <strong>{successResult.terms_scheduled}</strong> término(s) priorizados en SM-2 y{" "}
              <strong>{successResult.devices_notified}</strong> aviso(s) Push
              {typeof successResult.students_skipped === "number" && successResult.students_skipped > 0
                ? ` · ${successResult.students_skipped} omitido(s) sin refuerzo pendiente`
                : ""}
              .
            </span>
          </div>
          <Link
            href={backHref}
            className="px-3 py-1.5 rounded-xl bg-emerald-brand text-canvas font-bold text-xs shrink-0 text-center"
          >
            {backLabel}
          </Link>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-96 rounded-2xl bg-card border border-border-default animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-2xl bg-card border border-border-default animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 p-5 rounded-2xl bg-card border border-border-default space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Términos con Alta Tasa de Fallo</span>
              </h2>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-slate-muted font-mono">
                  {selectedTerms.length}/{stumbles.length} seleccionados
                </span>
                {stumbles.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedTerms(
                        selectedTerms.length === stumbles.length ? [] : stumbles.map((s) => s.term)
                      )
                    }
                    className="px-2 py-1 rounded-lg bg-canvas border border-border-default text-slate-300 hover:text-white cursor-pointer"
                  >
                    {selectedTerms.length === stumbles.length ? "Limpiar" : "Seleccionar todos"}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-default">
              <div className="flex flex-wrap items-center gap-2">
                {courses.length > 0 && (
                  <select
                    aria-label="Filtrar términos por curso"
                    value={courseId}
                    disabled={isFiltering}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCourseId(next);
                      void reload(next, level, minFail);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-amber-400 max-w-[230px]"
                  >
                    <option value="">
                      {mode === "classroom"
                        ? `Todos los cursos del aula (${courses.length})`
                        : `Todos los cursos (${courses.length})`}
                    </option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                )}

                {supportsLevelFilter && (
                  <select
                    aria-label="Filtrar por nivel CEFR"
                    value={level}
                    disabled={isFiltering}
                    onChange={(e) => {
                      const next = e.target.value;
                      setLevel(next);
                      void reload(courseId, next, minFail);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-amber-400"
                  >
                    <option value="">Todos los niveles</option>
                    {CEFR_FILTER_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Nivel {lvl}
                      </option>
                    ))}
                  </select>
                )}

                <div className="flex items-center gap-1 bg-canvas border border-border-default rounded-xl p-0.5">
                  {STUMBLE_THRESHOLD_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isFiltering}
                      onClick={() => {
                        setMinFail(opt.value);
                        void reload(courseId, level, opt.value);
                      }}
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
                disabled={isFiltering}
                onClick={() => void reload(courseId, level, minFail)}
                className="px-2.5 py-1.5 rounded-xl bg-canvas border border-border-default text-[11px] text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isFiltering ? "animate-spin" : ""}`} />
                <span>Actualizar</span>
              </button>
            </div>

            {fallbackNote && (
              <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
                {fallbackNote}
              </p>
            )}

            {isFiltering ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((slot) => (
                  <div key={slot} className="h-20 rounded-xl bg-canvas border border-border-default animate-pulse" />
                ))}
              </div>
            ) : stumbles.length === 0 ? (
              <div className="p-5 rounded-xl bg-canvas border border-border-default flex items-center gap-2.5 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-brand shrink-0" />
                <span>
                  Sin términos críticos para este filtro. Prueba cambiar el umbral a ≥ 20% o &apos;Con dificultad&apos;.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stumbles.map((st) => {
                  const isSelected = selectedTerms.includes(st.term);
                  return (
                    <button
                      key={`${st.itemKind || "term"}-${st.itemId || st.term}`}
                      type="button"
                      onClick={() => toggleTerm(st.term)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start justify-between gap-3 ${
                        isSelected
                          ? "bg-amber-500/10 border-amber-500/40 text-white"
                          : "bg-canvas border-border-default text-slate-400 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold font-mono text-xs truncate">{st.term}</span>
                          <span className="text-[10px] font-mono font-bold text-rose-400 shrink-0">
                            {st.failRate} Fallos
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-muted leading-snug">{st.desc}</p>
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                          {typeof st.affectedStudents === "number" && st.affectedStudents > 0 && (
                            <span className="inline-flex items-center gap-1 text-amber-300/90">
                              <Users className="w-3 h-3" />
                              {st.affectedStudents} alumno(s)
                            </span>
                          )}
                          {st.courseTitle && (
                            <span className="truncate text-slate-500">{st.courseTitle}</span>
                          )}
                        </div>
                      </div>

                      <div
                        className={`w-4 h-4 mt-0.5 rounded shrink-0 flex items-center justify-center ${
                          isSelected ? "bg-amber-400 text-canvas" : "border border-slate-600"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <ReinforceCampaignPanel
            mode={mode}
            backHref={backHref}
            selectedGame={selectedGame}
            onSelectGame={setSelectedGame}
            targetAudience={targetAudience}
            onSelectAudience={setTargetAudience}
            allAudienceLabel={allAudienceLabel}
            strugglingLabel={strugglingLabel}
            targetDuration={targetDuration}
            onSelectDuration={setTargetDuration}
            customMessage={customMessage}
            onChangeMessage={setCustomMessage}
            selectedCount={selectedTerms.length}
            isSubmitting={isSubmitting}
            error={error}
            onLaunch={() => void handleLaunch()}
          />
        </div>
      )}
    </div>
  );
}
