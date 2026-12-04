"use client";

import {
  STATUS_META,
  GroupedUserPayment,
  formatPen,
  resolveOrderSplitCents,
} from "../utils/payments-helpers";

interface CoursePurchasesTableProps {
  orders: GroupedUserPayment[];
  fallbackSplitPct: number;
  emptyMessage: string;
}

/** Tabla reutilizable de compras directas de cursos con desglose Total / Docente / WordTap. */
export function CoursePurchasesTable({
  orders,
  fallbackSplitPct,
  emptyMessage,
}: CoursePurchasesTableProps) {
  return (
    <div className="rounded-xl border border-border-default overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
          <tr>
            <th className="p-3">Estudiante</th>
            <th className="p-3">Curso</th>
            <th className="p-3">Total</th>
            <th className="p-3">Docente</th>
            <th className="p-3">WordTap</th>
            <th className="p-3">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default font-medium">
          {orders.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-4 text-center text-slate-400">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            orders.map(({ row: p, effectiveStatus, attempts }) => {
              const meta = STATUS_META[effectiveStatus] ?? {
                label: effectiveStatus.toUpperCase(),
                badgeClass: "bg-slate-700/40 text-slate-300 border border-border-default",
              };
              const { splitPct, teacherCents, platformCents } = resolveOrderSplitCents(
                p,
                fallbackSplitPct
              );
              return (
                <tr
                  key={`${p.user_id}-${p.product_title}`}
                  className="hover:bg-card-hover/50 transition-colors"
                >
                  <td className="p-3">
                    <div className="font-bold text-white flex items-center gap-2">
                      <span>{p.user_name || p.user_id}</span>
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
                  <td className="p-3 text-slate-200">{p.product_title}</td>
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
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
