"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, DollarSign, UserCheck } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { ToastNotification } from "@/components/ui/toast-notification";
import {
  getMonetizationTeacherDetailApi,
  TeacherMonetizationDetailResponse,
} from "@/services/api/monetization";
import {
  formatPen,
  getCourseAccessModelLabel,
  groupPaymentsByKey,
  resolveSummarySplitCents,
} from "../utils/payments-helpers";
import { CoursePurchasesTable } from "../components/course-purchases-table";
import { SettlePayoutModal, SettlePayoutTarget } from "../components/settle-payout-modal";

interface TeacherFinanceDetailViewProps {
  teacherId: string;
}

export function TeacherFinanceDetailView({ teacherId }: TeacherFinanceDetailViewProps) {
  const [data, setData] = useState<TeacherMonetizationDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [settleTarget, setSettleTarget] = useState<SettlePayoutTarget | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const applyDetailResult = useCallback(
    (res: Awaited<ReturnType<typeof getMonetizationTeacherDetailApi>>) => {
      if (res.error || !res.data) {
        setError(res.error || "No se pudo cargar el detalle financiero del docente.");
      } else {
        setData(res.data);
        setError(null);
      }
      setLoading(false);
    },
    []
  );

  const loadDetail = useCallback(async () => {
    const res = await getMonetizationTeacherDetailApi(teacherId);
    applyDetailResult(res);
  }, [teacherId, applyDetailResult]);

  useEffect(() => {
    let mounted = true;
    void getMonetizationTeacherDetailApi(teacherId).then((res) => {
      if (!mounted) return;
      applyDetailResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [teacherId, applyDetailResult]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 rounded-xl bg-card border border-border-default" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-28 rounded-2xl bg-card border border-border-default" />
          <div className="h-28 rounded-2xl bg-card border border-border-default" />
          <div className="h-28 rounded-2xl bg-card border border-border-default" />
        </div>
        <div className="h-64 rounded-2xl bg-card border border-border-default" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/monetization?tab=revenue"
          className="inline-flex items-center gap-1.5 text-xs text-emerald-brand hover:underline font-semibold"
        >
          <ArrowLeft size={14} />
          <span>Volver a Ingresos &amp; Liquidaciones</span>
        </Link>
        <div className="p-6 rounded-2xl bg-card border border-rose-500/30 text-sm text-rose-300">
          {error || "No se encontró información del docente."}
        </div>
      </div>
    );
  }

  const splitPct = data.plans_config?.teacherSplit ?? 70;
  const platformPct = 100 - splitPct;
  const { grossCents, pendingTeacherCents, settledTeacherCents, platformCents } =
    resolveSummarySplitCents(data.payments_summary, splitPct);

  const courseOrders = groupPaymentsByKey(
    (data.payments_summary?.payments ?? []).filter(
      (p) => p.provider.toLowerCase() === "paypal" && p.product_type === "one_time_course"
    ),
    (p) => `${p.user_id}::${p.product_title}`
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <ToastNotification message={toastMessage} variant="purple" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin/monetization?tab=revenue"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-brand hover:underline font-semibold"
          >
            <ArrowLeft size={14} />
            <span>Volver a Ingresos &amp; Liquidaciones</span>
          </Link>
          <div className="flex items-center gap-2.5 pt-1">
            <UserCheck size={20} className="text-emerald-brand" />
            <h1 className="text-2xl font-bold text-white">
              {data.teacher_name || "Docente"}
            </h1>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Referencia {splitPct}/{platformPct}
            </span>
          </div>
          <p className="text-xs text-slate-muted">
            Auditoría financiera individual de cursos y liquidaciones manuales en S/ PEN.
          </p>
        </div>

        {pendingTeacherCents > 0 && (
          <button
            type="button"
            onClick={() =>
              setSettleTarget({
                type: "teacher",
                id: teacherId,
                title: `Liquidar saldo pendiente a ${data.teacher_name || "Docente"}`,
                amountCents: pendingTeacherCents,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-brand text-canvas font-bold text-xs hover:bg-mint-brand transition-colors cursor-pointer self-start sm:self-auto"
          >
            <CheckCircle2 size={15} />
            <span>Marcar pendiente liquidado ({formatPen(pendingTeacherCents)})</span>
          </button>
        )}
      </div>

      {/* 3 KPIs del docente */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Total Recaudado (Bruto)
          </span>
          <h3 className="text-2xl font-black text-white font-mono">{formatPen(grossCents)}</h3>
          <p className="text-xs text-slate-400">{data.courses.length} cursos registrados</p>
        </div>
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Pendiente por Liquidar ({splitPct}%)
          </span>
          <h3 className="text-2xl font-black text-emerald-brand font-mono">
            {formatPen(pendingTeacherCents)}
          </h3>
          <p className="text-xs text-slate-400">
            Liquidado manualmente: {formatPen(settledTeacherCents)}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Retención WordTap ({platformPct}%)
          </span>
          <h3 className="text-2xl font-black text-amber-brand font-mono">
            {formatPen(platformCents)}
          </h3>
          <p className="text-xs text-slate-400">Operación y pasarela PayPal</p>
        </div>
      </div>

      {/* Desglose por cada curso del docente */}
      <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-emerald-brand" />
          <h2 className="text-sm font-bold text-white">Cursos del Docente</h2>
          <InfoTooltip
            title="Detalle por Curso"
            description="Precios configurados en S/ PEN y ventas directas acumuladas por cada curso publicado o en borrador de este autor."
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
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default font-medium">
              {data.courses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-slate-400">
                    Este docente aún no tiene cursos registrados.
                  </td>
                </tr>
              ) : (
                data.courses.map((c) => {
                  const isNonStandalone =
                    c.price_cents === 0 || c.access_tier === "free" || c.access_tier === "subscription";
                  const emptyLabel = c.access_tier === "subscription" ? "Incluido en Pro" : "Gratuito";
                  const netCents =
                    c.teacher_revenue_cents && c.teacher_revenue_cents > 0
                      ? c.teacher_revenue_cents
                      : Math.round((c.revenue_cents * splitPct) / 100);
                  const modelLabel = getCourseAccessModelLabel(c.access_tier);
                  return (
                    <tr key={c.id} className="hover:bg-card-hover/50 transition-colors">
                      <td className="p-3 font-bold text-white">{c.title}</td>
                      <td className="p-3 font-mono text-emerald-brand">{c.level}</td>
                      <td className="p-3 text-slate-300 text-[11px]">{modelLabel}</td>
                      <td className="p-3 font-mono text-white">
                        {isNonStandalone ? emptyLabel : formatPen(c.price_cents)}
                      </td>
                      <td className="p-3 font-mono text-slate-300">{c.sales}</td>
                      <td className="p-3 font-mono text-white">{formatPen(c.revenue_cents)}</td>
                      <td className="p-3 font-mono font-bold text-emerald-brand">
                        {formatPen(netCents)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compras directas en cursos de este docente */}
      <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center gap-2">
          <DollarSign size={16} className="text-amber-brand" />
          <h2 className="text-sm font-bold text-white">Historial de Compras Directas</h2>
        </div>

        <CoursePurchasesTable
          orders={courseOrders}
          fallbackSplitPct={splitPct}
          emptyMessage="Este docente aún no registra ventas directas vía PayPal."
          onSettleOrder={(row, orderTeacherCents) =>
            setSettleTarget({
              type: "order",
              id: row.id,
              title: `${row.product_title} (${row.user_name || row.user_id})`,
              subtitle: `Docente: ${data.teacher_name || "Docente"}`,
              amountCents: orderTeacherCents,
            })
          }
        />
      </div>

      <SettlePayoutModal
        target={settleTarget}
        onClose={() => setSettleTarget(null)}
        onSettled={async (count) => {
          setToastMessage(
            count > 0
              ? `Liquidación registrada (${count} ${count === 1 ? "orden" : "órdenes"}).`
              : "No había órdenes pendientes por liquidar."
          );
          setTimeout(() => setToastMessage(null), 3500);
          await loadDetail();
        }}
      />
    </div>
  );
}
