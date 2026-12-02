"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Brain,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import {
  getAdminGlobalDiagnosticsApi,
  getAdminGlobalStumblesApi,
} from "@/services/api";
import {
  CEFR_FILTER_LEVELS,
  STUMBLE_THRESHOLD_OPTIONS,
} from "@/features/reinforcement/constants";
import { CollapseToggleButton } from "@/features/reinforcement/components/collapse-toggle-button";
import { usePersistedCollapse } from "@/hooks/use-persisted-collapse";
import { Sm2PolicyCard } from "./sm2-policy-card";

interface DiagnosticsPanelProps {
  canConfigureSm2: boolean;
  canSendReinforce?: boolean;
  basePath: string;
  onPolicySaved: (msg: string) => void;
}

export function AdminDiagnosticsPanel({
  canConfigureSm2,
  canSendReinforce = false,
  basePath,
  onPolicySaved,
}: DiagnosticsPanelProps) {
  const [courseFilter, setCourseFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [minFailFilter, setMinFailFilter] = useState<number | undefined>(undefined);
  const [isTermsCollapsed, toggleTermsCollapsed] = usePersistedCollapse("wordtap_ui_collapsed_global_terms");
  const [isRiskCollapsed, toggleRiskCollapsed] = usePersistedCollapse("wordtap_ui_collapsed_global_risk");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "students", "global-diagnostics"],
    queryFn: async () => {
      const res = await getAdminGlobalDiagnosticsApi();
      if (res.error || !res.data) {
        throw new Error(
          res.error || "No se pudo cargar el diagnóstico global."
        );
      }
      return res.data;
    },
  });

  const hasCustomFilter = Boolean(courseFilter || levelFilter || minFailFilter !== undefined);

  const stumblesQuery = useQuery({
    queryKey: [
      "admin",
      "students",
      "global-stumbles",
      courseFilter,
      levelFilter,
      minFailFilter ?? "default",
    ],
    enabled: Boolean(data) && hasCustomFilter,
    queryFn: async () => {
      const res = await getAdminGlobalStumblesApi({
        courseId: courseFilter || undefined,
        level: levelFilter || undefined,
        minFail: minFailFilter,
      });
      if (res.error || !res.data) {
        throw new Error(res.error || "No se pudieron filtrar los términos críticos.");
      }
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-card border border-border-default"
            />
          ))}
        </div>
        <div className="h-48 rounded-2xl bg-card border border-border-default" />
        <div className="h-56 rounded-2xl bg-card border border-border-default" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>
          {error instanceof Error
            ? error.message
            : "Error al consultar el diagnóstico global."}
        </span>
      </div>
    );
  }

  const { diagnostics, policy } = data;
  const activeThreshold = minFailFilter ?? diagnostics.critical_threshold;
  const displayedTerms = hasCustomFilter
    ? stumblesQuery.data?.terms ?? diagnostics.critical_terms
    : diagnostics.critical_terms;
  const courseOptions = stumblesQuery.data?.courses ?? diagnostics.courses ?? [];
  const reinforceQuery = new URLSearchParams();
  if (courseFilter) reinforceQuery.set("courseId", courseFilter);
  if (levelFilter) reinforceQuery.set("level", levelFilter);
  if (minFailFilter !== undefined) reinforceQuery.set("minFail", String(minFailFilter));
  const reinforceQs = reinforceQuery.toString();
  const reinforceHref = `${basePath}/reinforce${reinforceQs ? `?${reinforceQs}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border-default">
          <div className="flex items-center justify-between text-xs text-slate-muted">
            <span>Alumnos con seguimiento</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {diagnostics.students_tracked}
          </p>
          <p className="text-[11px] text-slate-muted mt-1">
            {diagnostics.total_vocab_records} palabras registradas
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border-default">
          <div className="flex items-center justify-between text-xs text-slate-muted">
            <span>Repasos pendientes hoy</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-400 mt-2">
            {diagnostics.total_due_reviews}
          </p>
          <p className="text-[11px] text-slate-muted mt-1">
            {diagnostics.at_risk_students_count} alumnos con rezago o alta carga
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border-default">
          <div className="flex items-center justify-between text-xs text-slate-muted">
            <span>Precisión promedio</span>
            <Brain className="w-4 h-4 text-emerald-brand" />
          </div>
          <p className="text-2xl font-bold text-emerald-brand mt-2">
            {diagnostics.avg_accuracy_percent}%
          </p>
          <p className="text-[11px] text-slate-muted mt-1">
            Sobre todos los intentos de vocabulario
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border-default">
          <div className="flex items-center justify-between text-xs text-slate-muted">
            <span>Términos críticos (&ge;{diagnostics.critical_threshold}%)</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-rose-400 mt-2">
            {diagnostics.critical_terms.length}
          </p>
          <p className="text-[11px] text-slate-muted mt-1">
            Palabras con mayor tasa de error
          </p>
        </div>
      </div>

      <Sm2PolicyCard
        key={JSON.stringify(policy)}
        policy={policy}
        canConfigureSm2={canConfigureSm2}
        onSaved={() => {
          onPolicySaved("Política global de repaso actualizada con éxito");
          void refetch();
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                <span>Términos Críticos Globales</span>
                {isTermsCollapsed && (
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-canvas border border-border-default text-amber-300">
                    {displayedTerms.length} término{displayedTerms.length === 1 ? "" : "s"}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-muted">
                Palabras con fallo{" "}
                {activeThreshold < 0 ? "o marcadas con dificultad" : `≥ ${activeThreshold}%`} en
                la plataforma.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canSendReinforce && (
                <Link
                  href={reinforceHref}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generar Sesión de Refuerzo</span>
                </Link>
              )}
              <CollapseToggleButton
                collapsed={isTermsCollapsed}
                onToggle={toggleTermsCollapsed}
              />
            </div>
          </div>

          {!isTermsCollapsed && (
            <>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-default">
            {courseOptions.length > 0 && (
              <select
                aria-label="Filtrar términos críticos por curso"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-purple-400 max-w-[200px]"
              >
                <option value="">Todos los cursos ({courseOptions.length})</option>
                {courseOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label="Filtrar términos críticos por nivel"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-purple-400"
            >
              <option value="">Todos los niveles</option>
              {CEFR_FILTER_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  Nivel {lvl}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1 bg-canvas border border-border-default rounded-xl p-0.5">
              {STUMBLE_THRESHOLD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMinFailFilter(opt.value)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                    activeThreshold === opt.value
                      ? "bg-amber-500/20 text-amber-300 font-bold"
                      : "text-slate-muted hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void (hasCustomFilter ? stumblesQuery.refetch() : refetch())}
              className="p-1.5 rounded-xl bg-canvas border border-border-default text-slate-300 hover:text-white cursor-pointer"
              title="Actualizar términos"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${stumblesQuery.isFetching ? "animate-spin" : ""}`} />
            </button>
          </div>

          {displayedTerms.length === 0 ? (
            <div className="p-4 rounded-xl bg-canvas border border-border-default flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-brand shrink-0" />
              <span>
                Sin términos críticos para los filtros actuales.
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              {displayedTerms.map((ct) => (
                <div
                  key={`${ct.item_kind}:${ct.item_id}:${ct.term}`}
                  className="p-3 rounded-xl bg-canvas border border-border-default flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">
                      {ct.term}
                    </p>
                    <p className="text-[11px] text-slate-muted truncate">
                      {ct.translation || "Sin traducción"} ·{" "}
                      {ct.affected_students} alumno(s) · {ct.total_attempts}{" "}
                      intentos{ct.course_title ? ` · ${ct.course_title}` : ""}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                    {ct.fail_rate_percent}% fallos
                  </span>
                </div>
              ))}
            </div>
          )}
            </>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                <span>Alumnos que Requieren Atención</span>
                {isRiskCollapsed && (
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-canvas border border-border-default text-amber-300">
                    {diagnostics.at_risk_students.length} alumno{diagnostics.at_risk_students.length === 1 ? "" : "s"}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-muted">
                Estudiantes con 3 o más repasos pendientes hoy o precisión inferior
                al 70%.
              </p>
            </div>
            <CollapseToggleButton
              collapsed={isRiskCollapsed}
              onToggle={toggleRiskCollapsed}
            />
          </div>

          {!isRiskCollapsed && (
            <>
              {diagnostics.at_risk_students.length === 0 ? (
            <div className="p-4 rounded-xl bg-canvas border border-border-default flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-brand shrink-0" />
              <span>Ningún estudiante presenta rezago crítico hoy.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {diagnostics.at_risk_students.map((st) => (
                <Link
                  key={st.id}
                  href={`${basePath}/${st.id}`}
                  className="p-3 rounded-xl bg-canvas border border-border-default hover:border-purple-500/40 flex items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">
                      {st.name}
                    </p>
                    <p className="text-[11px] text-slate-muted truncate">
                      {st.email} · Nivel {st.learning_level}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {st.due_count} pendientes
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-card border border-border-default text-slate-light">
                      {st.total_attempts === 0 ? "Sin intentos" : `${st.accuracy_percent}%`}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-muted" />
                  </div>
                </Link>
              ))}
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
