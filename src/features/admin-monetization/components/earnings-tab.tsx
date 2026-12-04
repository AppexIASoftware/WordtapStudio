"use client";

import { DollarSign, Sparkles } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  TeacherCoursePricing,
} from "../types";
import { STATUS_META, groupPaymentsByKey } from "../utils/payments-helpers";
import { TeacherSettlementsSection } from "./teacher-settlements-section";

/** Sub-tab 3: Apartado 1 (WordTap independiente) y Apartado 2 (Docentes). */
interface EarningsTabProps {
  config: AdminMonetizationConfig;
  courses: TeacherCoursePricing[];
  paymentsSummary: AdminBillingPaymentsSummary | null;
  onRefresh?: () => Promise<void> | void;
  onNotify?: (msg: string) => void;
}

export function EarningsTab({
  config,
  courses,
  paymentsSummary,
  onRefresh,
  onNotify,
}: EarningsTabProps) {
  const usdTotal = ((paymentsSummary?.total_approved_usd_cents ?? 0) / 100).toFixed(2);
  const activeSubs = paymentsSummary?.active_subscriptions ?? 0;
  const trialingSubs = paymentsSummary?.trialing_subscriptions ?? 0;

  const paypalSubscriptions = (paymentsSummary?.payments ?? []).filter(
    (p) => p.provider.toLowerCase() === "paypal" && p.product_type === "monthly_subscription"
  );
  const subscriptionByUser = groupPaymentsByKey(paypalSubscriptions, (p) => p.user_id);

  return (
    <div className="space-y-8">
      {/* APARTADO 1: WORDTAP — FINANZAS PAYPAL PRO (INDEPENDIENTE DE DOCENTES) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Sparkles size={16} className="text-emerald-brand" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            1. WordTap — Suscripciones Globales PayPal Pro
          </h2>
          <InfoTooltip
            title="Pool de Suscripción Global"
            description={`Suscripción mensual administrada por WordTap vía PayPal (S/ ${config.subPrice.toFixed(2)} PEN / $${config.subPriceUsd.toFixed(2)} USD/mes). Independiente de las ventas directas de docentes.`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-card border border-border-default space-y-2 shadow-card-soft">
            <span className="text-[10px] font-mono text-slate-subtle uppercase">
              Suscripciones PayPal Activas / Prueba Gratis
            </span>
            <h3 className="text-2xl font-black text-emerald-brand font-mono">
              {activeSubs} / {trialingSubs}
            </h3>
            <p className="text-xs text-slate-400">
              Cobradas activas vs en prueba gratuita ($0.00 hoy)
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-card border border-border-default space-y-2 shadow-card-soft">
            <span className="text-[10px] font-mono text-slate-subtle uppercase">
              Ganancia Real Suscripciones (PayPal USD)
            </span>
            <h3 className="text-2xl font-black text-white font-mono">${usdTotal} USD</h3>
            <p className="text-xs text-mint-brand font-medium">
              Tarifa actual: ${config.subPriceUsd.toFixed(2)} USD/mes • Pruebas gratis no suman ganancia
            </p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-brand" />
              <span>Estado de Suscripción por Usuario (PayPal)</span>
            </h3>
            <p className="text-xs text-slate-muted mt-0.5">
              Un único estado consolidado por estudiante; las pruebas gratuitas muestran $0.00 USD y no cuentan como ingreso.
            </p>
          </div>
          <div className="rounded-xl border border-border-default overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-card-hover/80 text-slate-subtle border-b border-border-default font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Estudiante</th>
                  <th className="p-3">Plan</th>
                  <th className="p-3">Pasarela</th>
                  <th className="p-3">Cobrado Hoy</th>
                  <th className="p-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default font-medium">
                {subscriptionByUser.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-400">
                      Aún no hay suscripciones PayPal registradas.
                    </td>
                  </tr>
                ) : (
                  subscriptionByUser.map(({ row: p, effectiveStatus, isTrial, attempts }) => {
                    const meta = STATUS_META[effectiveStatus] ?? {
                      label: effectiveStatus.toUpperCase(),
                      badgeClass: "bg-slate-700/40 text-slate-300 border border-border-default",
                    };
                    const chargedDisplay = isTrial
                      ? "$0.00 USD"
                      : `$${(p.amount_cents / 100).toFixed(2)} ${p.currency}`;
                    return (
                      <tr key={p.user_id} className="hover:bg-card-hover/50 transition-colors">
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
                        <td className="p-3 font-mono uppercase text-emerald-brand">{p.provider}</td>
                        <td className="p-3 font-mono font-bold text-white">
                          <span>{chargedDisplay}</span>
                          {isTrial && (
                            <span className="block text-[10px] font-normal text-amber-300">
                              Sin cobro (Trial)
                            </span>
                          )}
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
        </div>
      </section>

      {/* APARTADO 2: DOCENTES — 3 CONTENEDORES INDEPENDIENTES */}
      <TeacherSettlementsSection
        config={config}
        courses={courses}
        paymentsSummary={paymentsSummary}
        onRefresh={onRefresh}
        onNotify={onNotify}
      />
    </div>
  );
}
