"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TeacherKpiGrid } from "@/features/dashboard/components/teacher-kpi-grid";
import { TeacherPipeline } from "@/features/dashboard/components/teacher-pipeline";

const PERIODS = [
  { id: "today", label: "Hoy" },
  { id: "7d", label: "7 Días" },
  { id: "30d", label: "30 Días" },
  { id: "year", label: "Año" },
] as const;

export default function TeacherDashboardPage() {
  const [period, setPeriod] = useState<"today" | "7d" | "30d" | "year">("7d");
  const router = useRouter();

  return (
    <div className="p-6 md:p-8 w-full space-y-6">
      {/* Banner de encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
            Dashboard de Aprendizaje
          </h1>
          <p className="text-sm text-slate-muted mt-1">
            Monitoreo en tiempo real de alumnos, contenido y pipeline de cursos.
          </p>
        </div>

        {/* Pestañas de filtro de tiempo */}
        <div className="flex items-center gap-1 p-1 bg-card rounded-xl border border-border-default text-xs font-mono">
          {PERIODS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                period === item.id
                  ? "bg-canvas text-emerald-brand font-bold border border-border-default shadow-sm"
                  : "text-slate-muted hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cuadrícula de tarjetas KPI */}
      <TeacherKpiGrid period={period} />

      {/* Pipeline de cursos */}
      <TeacherPipeline onNewCourse={() => router.push("/teacher/builder")} />
    </div>
  );
}

