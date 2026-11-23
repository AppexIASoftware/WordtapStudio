"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Brain,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";
import { getAdminGlobalDiagnosticsApi } from "@/services/api";
import { Sm2PolicyCard } from "./sm2-policy-card";

interface DiagnosticsPanelProps {
  canConfigureSm2: boolean;
  basePath: string;
  onPolicySaved: (msg: string) => void;
}

export function AdminDiagnosticsPanel({
  canConfigureSm2,
  basePath,
  onPolicySaved,
}: DiagnosticsPanelProps) {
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">
              Términos Críticos Globales
            </h3>
            <p className="text-xs text-slate-muted">
              Palabras con tasa de fallo igual o superior al{" "}
              {diagnostics.critical_threshold}% en toda la plataforma.
            </p>
          </div>

          {diagnostics.critical_terms.length === 0 ? (
            <div className="p-4 rounded-xl bg-canvas border border-border-default flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-brand shrink-0" />
              <span>
                Sin términos críticos sobre el umbral configurado actualmente.
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              {diagnostics.critical_terms.map((ct) => (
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
                      intentos
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                    {ct.fail_rate_percent}% fallos
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">
              Alumnos que Requieren Atención
            </h3>
            <p className="text-xs text-slate-muted">
              Estudiantes con 3 o más repasos pendientes hoy o precisión inferior
              al 70%.
            </p>
          </div>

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
                      {st.accuracy_percent}%
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-muted" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
