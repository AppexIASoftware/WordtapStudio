"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AdminBillingPaymentRow } from "../types";
import {
  STATUS_META,
  GroupedUserPayment,
  formatPen,
  resolveOrderSplitCents,
} from "../utils/payments-helpers";

export type PayoutFilter = "all" | "pending" | "settled";

interface CoursePurchasesTableProps {
  orders: GroupedUserPayment[];
  fallbackSplitPct: number;
  emptyMessage: string;
  onSettleOrder?: (row: AdminBillingPaymentRow, teacherCents: number) => void;
  getStudentHref?: (row: AdminBillingPaymentRow) => string | null;
  getCourseHref?: (row: AdminBillingPaymentRow) => string | null;
  payoutFilter?: PayoutFilter;
  onPayoutFilterChange?: (filter: PayoutFilter) => void;
}

/** Tabla reutilizable de compras directas de cursos con desglose Total / Docente / WordTap y control manual de liquidación. */
export function CoursePurchasesTable({
  orders,
  fallbackSplitPct,
  emptyMessage,
  onSettleOrder,
  getStudentHref,
  getCourseHref,
  payoutFilter,
  onPayoutFilterChange,
}: CoursePurchasesTableProps) {
  const [internalFilter, setInternalFilter] = useState<PayoutFilter>("all");
  const filter = payoutFilter ?? internalFilter;
  const setFilter = (next: PayoutFilter) => {
    if (onPayoutFilterChange) {
      onPayoutFilterChange(next);
    } else {
      setInternalFilter(next);
    }
  };

  const filtered = orders.filter(({ row }) => {
    if (filter === "all") return true;
    const isSettled = row.payout_status === "settled";
    if (filter === "settled") return isSettled;
    return row.status === "approved" && !isSettled;
  });

  const pendingCount = orders.filter(
    ({ row }) => row.status === "approved" && row.payout_status !== "settled"
  ).length;
  const settledCount = orders.filter(
    ({ row }) => row.payout_status === "settled"
  ).length;

  return (
    <div className="space-y-3">
      {orders.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(
            [
              { id: "all", label: `Todos (${orders.length})` },
              { id: "pending", label: `Pendientes (${pendingCount})` },
              { id: "settled", label: `Liquidados (${settledCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-2.5 py-1 rounded-lg font-mono font-semibold transition-colors cursor-pointer ${
                filter === item.id
                  ? "bg-emerald-brand/20 text-emerald-brand border border-emerald-brand/40"
                  : "bg-canvas text-slate-400 border border-border-default hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-border-default overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
            <tr>
              <th className="p-3">Estudiante</th>
              <th className="p-3">Curso</th>
              <th className="p-3">Total</th>
              <th className="p-3">Docente</th>
              <th className="p-3">WordTap</th>
              <th className="p-3">Pago</th>
              <th className="p-3">Liquidación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default font-medium">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-4 text-center text-slate-400">
                  {orders.length === 0
                    ? emptyMessage
                    : "No hay compras en este estado de liquidación."}
                </td>
              </tr>
            ) : (
              filtered.map(({ row: p, effectiveStatus, attempts }) => {
                const meta = STATUS_META[effectiveStatus] ?? {
                  label: effectiveStatus.toUpperCase(),
                  badgeClass: "bg-slate-700/40 text-slate-300 border border-border-default",
                };
                const { splitPct, teacherCents, platformCents } = resolveOrderSplitCents(
                  p,
                  fallbackSplitPct
                );
                const isSettled = p.payout_status === "settled";
                const canSettle =
                  Boolean(onSettleOrder) && p.status === "approved" && !isSettled;
                const studentHref = getStudentHref?.(p) ?? null;
                const courseHref = getCourseHref?.(p) ?? null;
                return (
                  <tr
                    key={`${p.id}-${p.user_id}`}
                    className="hover:bg-card-hover/50 transition-colors"
                  >
                    <td className="p-3">
                      <div className="font-bold text-white flex items-center gap-2">
                        {studentHref ? (
                          <Link
                            href={studentHref}
                            className="no-underline hover:text-emerald-brand transition-colors"
                          >
                            {p.user_name || p.user_id}
                          </Link>
                        ) : (
                          <span>{p.user_name || p.user_id}</span>
                        )}
                        {attempts > 1 && (
                          <span className="text-[10px] font-mono text-slate-400">
                            ({attempts} intentos)
                          </span>
                        )}
                      </div>
                      {p.user_email && (
                        <div className="text-[11px] text-slate-400">{p.user_email}</div>
                      )}
                    </td>
                    <td className="p-3 text-slate-200">
                      {courseHref ? (
                        <Link
                          href={courseHref}
                          className="no-underline hover:text-emerald-brand transition-colors font-semibold"
                        >
                          {p.product_title}
                        </Link>
                      ) : (
                        p.product_title
                      )}
                    </td>
                    <td className="p-3 font-mono font-bold text-white">
                      {formatPen(p.amount_cents)}
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-brand">
                      {formatPen(teacherCents)}
                      <span className="ml-1 text-[10px] text-slate-400">({splitPct}%)</span>
                    </td>
                    <td className="p-3 font-mono text-amber-300">
                      {formatPen(platformCents)}
                      <span className="ml-1 text-[10px] text-slate-400">({100 - splitPct}%)</span>
                    </td>
                    <td className="p-3 font-mono text-[11px]">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[11px]">
                      {isSettled ? (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-brand/15 text-emerald-brand border border-emerald-brand/30">
                            <CheckCircle2 size={11} />
                            LIQUIDADO
                          </span>
                          {p.payout_reference && (
                            <div className="text-[10px] text-slate-400">{p.payout_reference}</div>
                          )}
                        </div>
                      ) : p.status === "approved" ? (
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            PENDIENTE
                          </span>
                          {canSettle && onSettleOrder && (
                            <button
                              type="button"
                              onClick={() => onSettleOrder(p, teacherCents)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-brand text-canvas hover:bg-mint-brand transition-colors cursor-pointer"
                            >
                              Liquidar
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-500">—</span>
                      )}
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
