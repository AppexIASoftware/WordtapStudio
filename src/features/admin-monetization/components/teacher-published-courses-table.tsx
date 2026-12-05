"use client";

import { useRouter } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import type { OverviewCourseRow } from "@/services/api/monetization";
import { formatPen, getCourseAccessModelLabel } from "../utils/payments-helpers";

interface TeacherPublishedCoursesTableProps {
  courses: OverviewCourseRow[];
  splitPct: number;
  returnUrl: string;
}

/** Tabla de cursos publicados del docente con enlace directo al builder del curso. */
export function TeacherPublishedCoursesTable({
  courses,
  splitPct,
  returnUrl,
}: TeacherPublishedCoursesTableProps) {
  const router = useRouter();

  return (
    <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen size={16} className="text-emerald-brand" />
        <h2 className="text-sm font-bold text-foreground">Mis Cursos</h2>
        <InfoTooltip
          title="Resumen por Curso"
          description="Precios en S/ PEN, ventas directas acumuladas y ganancia neta por cada uno de tus cursos publicados."
        />
      </div>

      <div className="rounded-xl border border-border-default overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
            <tr>
              <th className="p-3">Curso</th>
              <th className="p-3">Nivel</th>
              <th className="p-3">Modelo</th>
              <th className="p-3 font-mono">Precio Público</th>
              <th className="p-3 font-mono">Ventas</th>
              <th className="p-3 font-mono">Bruto</th>
              <th className="p-3 font-mono">Neto Docente ({splitPct}%)</th>
              <th className="p-3 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default font-medium">
            {courses.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-slate-400">
                  Aún no tienes cursos publicados.
                </td>
              </tr>
            ) : (
              courses.map((c) => {
                const isNonStandalone =
                  c.price_cents === 0 ||
                  c.access_tier === "free" ||
                  c.access_tier === "subscription";
                const emptyLabel =
                  c.access_tier === "subscription" ? "Incluido en Pro" : "Gratuito";
                const netCents =
                  c.teacher_revenue_cents && c.teacher_revenue_cents > 0
                    ? c.teacher_revenue_cents
                    : Math.round((c.revenue_cents * splitPct) / 100);
                const modelLabel = getCourseAccessModelLabel(c.access_tier);
                return (
                  <tr
                    key={c.id}
                    onClick={() =>
                      router.push(
                        `/teacher/builder?courseId=${encodeURIComponent(
                          c.id
                        )}&from=${encodeURIComponent(returnUrl)}`
                      )
                    }
                    className="hover:bg-card-hover/60 transition-colors cursor-pointer group"
                  >
                    <td className="p-3 font-bold text-foreground group-hover:text-emerald-brand transition-colors">
                      {c.title}
                    </td>
                    <td className="p-3 font-mono text-emerald-brand">{c.level}</td>
                    <td className="p-3 text-slate-400 text-[11px]">{modelLabel}</td>
                    <td className="p-3 font-mono text-foreground">
                      {isNonStandalone ? emptyLabel : formatPen(c.price_cents)}
                    </td>
                    <td className="p-3 font-mono text-slate-400">{c.sales}</td>
                    <td className="p-3 font-mono text-foreground">
                      {formatPen(c.revenue_cents)}
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-brand">
                      {formatPen(netCents)}
                    </td>
                    <td className="p-3 text-right text-slate-400 group-hover:text-emerald-brand transition-colors">
                      <ChevronRight size={15} className="inline-block" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
