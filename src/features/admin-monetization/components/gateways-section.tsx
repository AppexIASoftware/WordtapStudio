"use client";

import { CreditCard } from "lucide-react";
import { AdminMonetizationConfig } from "../types";

/** Configuración de la pasarela activa (PayPal Subscriptions). */
interface GatewaysSectionProps {
  config: AdminMonetizationConfig;
}

export function GatewaysSection({ config }: GatewaysSectionProps) {
  return (
    <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-default pb-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CreditCard size={16} className="text-emerald-brand" />
            <span>Pasarela de Pago Activa: PayPal Subscriptions</span>
          </h3>
          <p className="text-xs text-slate-muted mt-0.5">
            Tarifa visible S/ {config.subPrice.toFixed(2)} PEN • Cobro PayPal ${config.subPriceUsd.toFixed(2)} USD (tasa {config.exchangeRatePen.toFixed(2)}).
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-brand/20 text-emerald-brand border border-emerald-brand/30 self-start sm:self-auto">
          Pasarela Única Activa
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-canvas border border-emerald-brand/40 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold font-mono text-xs">
              P
            </span>
            <strong className="text-white text-xs font-bold">PayPal Subscriptions</strong>
          </div>
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-brand/20 text-emerald-brand border border-emerald-brand/30">
            Suscripción Activa
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          <div>
            <label className="block text-[9px] text-slate-subtle mb-0.5 uppercase">
              Modo de Cobro:
            </label>
            <div className="w-full bg-card border border-border-default rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200">
              {config.gateways.paypal?.mode || "subscriptions"} ({config.gateways.paypal?.currency || "USD"})
            </div>
          </div>
          <div>
            <label className="block text-[9px] text-slate-subtle mb-0.5 uppercase">
              Precio Dinámico PayPal (USD):
            </label>
            <div className="w-full bg-card border border-border-default rounded-lg px-2.5 py-1.5 text-[11px] text-emerald-brand font-bold">
              ${config.subPriceUsd.toFixed(2)} USD (Trial {config.trialDays}d a $0.00)
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-border-default text-[10px] grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-400">
          <div className="flex justify-between">
            <span>Webhook Endpoint:</span>
            <span className="text-slate-200 font-mono">/webhooks/payments/paypal</span>
          </div>
          <div className="flex justify-between">
            <span>Secretos:</span>
            <span className="text-white font-mono">Solo en WordtapAPI (.env)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
