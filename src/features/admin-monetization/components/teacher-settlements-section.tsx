"use client";

import { useState } from "react";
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
import { SettlePayoutModal, SettlePayoutTarget } from "./settle-payout-modal";

interface TeacherSettlementsSectionProps {
  config: AdminMonetizationConfig;
  courses: TeacherCoursePricing[];
  paymentsSummary: AdminBillingPaymentsSummary | null;
  onRefresh?: () => Promise<void> | void;
  onNotify?: (msg: string) => void;
}

/** Apartado 2: finanzas exclusivas de Docentes (liquidación manual por Admin). */
export function TeacherSettlementsSection({
  config,
  courses,
  paymentsSummary,
  onRefresh,
  onNotify,
}: TeacherSettlementsSectionProps) {
  const [settleTarget, setSettleTarget] = useState<SettlePayoutTarget | null>(null);
  const {
    grossCents: grossPenCents,
    pendingTeacherCents,
    settledTeacherCents,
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
          2. Docentes — Cursos &amp; Liquidación Manual
        </h2>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
          Referencia {config.teacherSplit}/{config.platformSplit}
        </span>
        <InfoTooltip
          title="Ventas Directas & Liquidación Manual"
          description={`PayPal cobra el 100% en S/ PEN equivalente (USD). El porcentaje (${config.teacherSplit}% docente / ${config.platformSplit}% WordTap) sirve como referencia para que el Administrador registre la entrega manual al docente.`}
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
            Pendiente por Liquidar ({config.teacherSplit}%)
          </span>
          <h3 className="text-2xl font-black text-emerald-brand font-mono">
            {formatPen(pendingTeacherCents)}
          </h3>
          <p className="text-xs text-slate-400">
            Ya liquidado manualmente: {formatPen(settledTeacherCents)}
          </p>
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
          onSettleOrder={(row, teacherCents) =>
            setSettleTarget({
              type: "order",
              id: row.id,
              title: `${row.product_title} (${row.user_name || row.user_id})`,
              subtitle: `Docente: ${row.teacher_name || "Docente"}`,
              amountCents: teacherCents,
            })
          }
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
                <th className="p-3 font-mono">Por Liquidar</th>
                <th className="p-3 font-mono">Retención WordTap</th>
                <th className="p-3 text-right">Acciones</th>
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
                      {formatPen(t.pendingPenCents)}
                      {t.settledPenCents > 0 && (
                        <div className="text-[10px] font-normal text-slate-400">
                          Liquidado: {formatPen(t.settledPenCents)}
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-mono text-amber-300">
                      {formatPen(t.platformPenCents)}
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        {t.teacherId && t.pendingPenCents > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSettleTarget({
                                type: "teacher",
                                id: t.teacherId,
                                title: `Liquidar pendiente de ${t.teacherName}`,
                                subtitle: `${t.totalSales} ventas acumuladas`,
                                amountCents: t.pendingPenCents,
                              })
                            }
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-brand text-canvas hover:bg-mint-brand transition-colors cursor-pointer"
                          >
                            Liquidar
                          </button>
                        )}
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
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <SettlePayoutModal
        target={settleTarget}
        onClose={() => setSettleTarget(null)}
        onSettled={async (count) => {
          onNotify?.(
            count > 0
              ? `Liquidación registrada (${count} ${count === 1 ? "orden" : "órdenes"}).`
              : "No había órdenes pendientes por liquidar."
          );
          await onRefresh?.();
        }}
      />
    </section>
  );
}
