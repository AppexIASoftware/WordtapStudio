"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, DollarSign, Users } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  TeacherCoursePricing,
} from "../types";
import {
  formatPen,
  groupCoursesByTeacher,
  groupPaymentsByKey,
  resolveSummarySplitCents,
} from "../utils/payments-helpers";
import { CoursePurchasesTable } from "./course-purchases-table";

interface TeacherSettlementsSectionProps {
  config: AdminMonetizationConfig;
  courses: TeacherCoursePricing[];
  paymentsSummary: AdminBillingPaymentsSummary | null;
}

/** Apartado 2: finanzas exclusivas de Docentes (3 contenedores). */
export function TeacherSettlementsSection({
  config,
  courses,
  paymentsSummary,
}: TeacherSettlementsSectionProps) {
  const {
    grossCents: grossPenCents,
    teacherCents: teacherPenCents,
    platformCents: platformPenCents,
  } = resolveSummarySplitCents(paymentsSummary, config.teacherSplit);

  const courseOrders = (paymentsSummary?.payments ?? []).filter(
    (p) => p.provider.toLowerCase() === "paypal" && p.product_type === "one_time_course"
  );
  const coursePurchasesByUser = groupPaymentsByKey(
    courseOrders,
    (p) => `${p.user_id}::${p.product_title}`
  );
  const teacherSummaries = groupCoursesByTeacher(courses, config.teacherSplit);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <BookOpen size={16} className="text-amber-brand" />
        <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
          2. Docentes — Cursos &amp; Liquidación Directa
        </h2>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
          Split {config.teacherSplit}/{config.platformSplit}
        </span>
        <InfoTooltip
          title="Ventas Directas de Cursos"
          description={`Liquidación sobre ventas vitalicias en S/ PEN vía PayPal. Cada orden guarda un snapshot del split (${config.teacherSplit}% docente / ${config.platformSplit}% WordTap) al momento de compra.`}
        />
      </div>

      {/* Contenedor 1: 3 KPIs balanceados */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Total Recaudado Cursos (Bruto)
          </span>
          <h3 className="text-2xl font-black text-white font-mono">
            {formatPen(grossPenCents)}
          </h3>
          <p className="text-xs text-slate-400">Compras directas aprobadas vía PayPal</p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            A Liquidar Docentes ({config.teacherSplit}%)
          </span>
          <h3 className="text-2xl font-black text-emerald-brand font-mono">
            {formatPen(teacherPenCents)}
          </h3>
          <p className="text-xs text-slate-400">Neto acumulado para autores</p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Retención WordTap ({config.platformSplit}%)
          </span>
          <h3 className="text-2xl font-black text-amber-brand font-mono">
            {formatPen(platformPenCents)}
          </h3>
          <p className="text-xs text-slate-400">Pasarela, infraestructura y audio</p>
        </div>
      </div>

      {/* Contenedor 2: Compras Directas por Estudiante (Total | Docente | WordTap) */}
      <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center gap-2">
          <DollarSign size={16} className="text-amber-brand" />
          <h3 className="text-sm font-bold text-white">
            Compras Directas por Estudiante
          </h3>
          <InfoTooltip
            title="Desglose por Orden"
            description="Muestra el monto total cobrado al estudiante, el neto del docente y la retención de WordTap registrados en la base de datos por cada compra."
          />
        </div>

        <CoursePurchasesTable
          orders={coursePurchasesByUser}
          fallbackSplitPct={config.teacherSplit}
          emptyMessage="Aún no hay compras directas de cursos registradas vía PayPal."
        />
      </div>

      {/* Contenedor 3: Liquidación Agrupada por Docente */}
      <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-emerald-brand" />
          <h3 className="text-sm font-bold text-white">
            Auditoría &amp; Liquidación por Docente
          </h3>
          <InfoTooltip
            title="Resumen por Autor"
            description="Agrupa los cursos y ventas por docente. Haz clic en un docente para ver el desglose individual de cada curso y sus ventas."
          />
        </div>

        <div className="rounded-xl border border-border-default overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Docente</th>
                <th className="p-3 font-mono">Cursos</th>
                <th className="p-3 font-mono">Ventas Directas</th>
                <th className="p-3 font-mono">Bruto (PEN)</th>
                <th className="p-3 font-mono">A Liquidar Docente</th>
                <th className="p-3 font-mono">Retención WordTap</th>
                <th className="p-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default font-medium">
              {teacherSummaries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-slate-400">
                    No hay docentes con cursos registrados.
                  </td>
                </tr>
              ) : (
                teacherSummaries.map((t) => (
                  <tr key={t.teacherId || t.teacherName} className="hover:bg-card-hover/50 transition-colors">
                    <td className="p-3 font-bold text-white">{t.teacherName}</td>
                    <td className="p-3 font-mono text-slate-300">{t.courseCount}</td>
                    <td className="p-3 font-mono text-slate-300">
                      {t.totalSales > 0 ? `${t.totalSales} ventas` : "0"}
                    </td>
                    <td className="p-3 font-mono font-bold text-white">
                      {formatPen(t.grossPenCents)}
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-brand">
                      {formatPen(t.teacherNetPenCents)}
                    </td>
                    <td className="p-3 font-mono text-amber-300">
                      {formatPen(t.platformPenCents)}
                    </td>
                    <td className="p-3 text-right">
                      {t.teacherId ? (
                        <Link
                          href={`/admin/monetization/teachers/${encodeURIComponent(t.teacherId)}`}
                          className="inline-flex items-center gap-1 text-xs text-emerald-brand hover:text-mint-brand font-semibold transition-colors"
                        >
                          <span>Ver finanzas</span>
                          <ArrowRight size={13} />
                        </Link>
                      ) : (
                        <span className="text-[11px] text-slate-500">Sin ID</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
