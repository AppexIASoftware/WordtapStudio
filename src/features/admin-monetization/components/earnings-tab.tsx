"use client";

import { DollarSign } from "lucide-react";
import {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  TeacherCoursePricing,
} from "../types";

/** Sub-tab 3: liquidación de regalías, pagos reales y precios de cursos. */
interface EarningsTabProps {
  config: AdminMonetizationConfig;
  courses: TeacherCoursePricing[];
  paymentsSummary: AdminBillingPaymentsSummary | null;
  onSelectCourse: (course: TeacherCoursePricing) => void;
}

export function EarningsTab({
  config,
  courses,
  paymentsSummary,
  onSelectCourse,
}: EarningsTabProps) {
  const usdTotal = ((paymentsSummary?.total_approved_usd_cents ?? 0) / 100).toFixed(2);
  const penTotal = ((paymentsSummary?.total_approved_pen_cents ?? 0) / 100).toFixed(2);
  const activeSubs = paymentsSummary?.active_subscriptions ?? 0;
  const trialingSubs = paymentsSummary?.trialing_subscriptions ?? 0;
  const payments = paymentsSummary?.payments ?? [];
  return (
    <div className="space-y-6">
      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-2 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Suscripciones PayPal Activas / Trial
          </span>
          <h3 className="text-2xl font-black text-emerald-brand font-mono">
            {activeSubs} / {trialingSubs}
          </h3>
          <p className="text-xs text-slate-400">Activas vs en prueba gratuita</p>
        </div>
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-2 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Ingresos Suscripción (PayPal USD)
          </span>
          <h3 className="text-2xl font-black text-white font-mono">${usdTotal} USD</h3>
          <p className="text-xs text-mint-brand font-medium">
            Tarifa actual: ${config.subPriceUsd.toFixed(2)} USD / mes
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-2 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Ventas Directas (PEN)
          </span>
          <h3 className="text-2xl font-black text-amber-brand font-mono">S/ {penTotal} PEN</h3>
          <p className="text-xs text-slate-400">Split docente {config.teacherSplit}%</p>
        </div>
      </div>

      {/* Historial Real de Pagos */}
      <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-brand" />
              <span>Pagos y Suscripciones Recientes (WordtapAPI)</span>
            </h3>
            <p className="text-xs text-slate-muted mt-0.5">
              Movimientos reales registrados en orders y subscriptions.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-border-default overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Estudiante</th>
                <th className="p-3">Concepto</th>
                <th className="p-3">Pasarela</th>
                <th className="p-3">Monto</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default font-medium">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-400">
                    Aún no hay pagos registrados en el servidor.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-card-hover/50 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-white">{p.user_name || p.user_id}</div>
                      {p.user_email && <div className="text-[11px] text-slate-400">{p.user_email}</div>}
                    </td>
                    <td className="p-3 text-slate-200">{p.product_title}</td>
                    <td className="p-3 font-mono uppercase text-emerald-brand">{p.provider}</td>
                    <td className="p-3 font-mono font-bold text-white">
                      {p.currency === "USD" ? "$" : "S/ "}
                      {(p.amount_cents / 100).toFixed(2)} {p.currency}
                    </td>
                    <td className="p-3 font-mono text-[11px]">{p.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cursos de mi Autoría: Precios Standalone & Split */}
      <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-brand" />
              <span>
                Mis Cursos: Precios Standalone & Liquidación Directa (Split {config.teacherSplit}/
                {config.platformSplit})
              </span>
            </h3>
            <p className="text-xs text-slate-muted mt-0.5">
              Precios fijados por vos para venta directa en el catálogo móvil vs regalías por suscripción.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border-default overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Curso</th>
                <th className="p-3">Nivel</th>
                <th className="p-3">Modelo</th>
                <th className="p-3 font-mono">Precio Público</th>
                <th className="p-3 font-mono">Tu Ganancia ({config.teacherSplit}%)</th>
                <th className="p-3 font-mono">Ventas Directas</th>
                <th className="p-3 font-mono">Total Neto</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default font-medium">
              {courses.map((c) => {
                const teacherCut = c.price * (config.teacherSplit / 100);
                const totalNet = c.sales * teacherCut;
                const isFree = c.price === 0;

                return (
                  <tr
                    key={c.id}
                    className="hover:bg-card-hover/50 transition-colors"
                  >
                    <td className="p-3 font-bold text-white">{c.title}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          c.level.startsWith("A1")
                            ? "bg-emerald-brand/20 text-emerald-brand"
                            : "bg-blue-500/20 text-blue-400"
                        }`}
                      >
                        {c.level}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300 text-[11px]">{c.model}</td>
                    <td
                      className={`p-3 font-mono ${
                        isFree ? "text-slate-400" : "text-white font-bold"
                      }`}
                    >
                      {isFree ? "Gratuito" : `$${c.price.toFixed(2)} USD`}
                    </td>
                    <td
                      className={`p-3 font-mono ${
                        isFree ? "text-slate-500" : "text-emerald-brand font-bold"
                      }`}
                    >
                      {isFree ? "$0.00 USD" : `$${teacherCut.toFixed(2)} USD`}
                    </td>
                    <td className="p-3 font-mono text-slate-300">
                      {c.sales > 0 ? `${c.sales} alumnos` : "0"}
                    </td>
                    <td
                      className={`p-3 font-mono font-bold ${
                        totalNet > 0 ? "text-emerald-brand" : "text-slate-500"
                      }`}
                    >
                      {totalNet > 0 ? `$${totalNet.toFixed(2)} USD` : "$0.00 USD"}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectCourse(c)}
                        className="text-xs text-emerald-brand hover:underline font-semibold cursor-pointer"
                      >
                        Ajustar Precio
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Dos Flujos de Ingreso */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
          <div className="p-3 rounded-xl bg-canvas border border-border-default space-y-1">
            <span className="text-emerald-brand font-mono font-bold text-[10px]">
              FLUJO 1: VENTAS DIRECTAS DE CURSOS ({config.teacherSplit}% NETO)
            </span>
            <p className="text-[11px] text-slate-300">
              Cobrás el {config.teacherSplit}% neto de cada venta de por vida fijada por vos. El {config.platformSplit}% retiene WordTap para pasarela, infraestructura y síntesis neural de audio.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-canvas border border-border-default space-y-1">
            <span className="text-amber-brand font-mono font-bold text-[10px]">
              FLUJO 2: POOL DE SUSCRIPCIÓN GLOBAL (${config.subPrice.toFixed(2)}/MES)
            </span>
            <p className="text-[11px] text-slate-300">
              Reparto proporcional mensual en base a lecciones completadas por usuarios Premium. La tarifa de suscripción la administra la plataforma.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
