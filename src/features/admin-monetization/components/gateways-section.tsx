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
      </div>

      <div className="p-4 rounded-2xl bg-canvas border border-emerald-brand/40 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-blue-500/15 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  fill="#0070BA"
                  d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .76-.652h6.893c2.307 0 4.003.654 4.906 1.892.845 1.158 1.041 2.752.583 4.74-.647 2.813-2.548 4.496-5.217 4.496H9.95a.77.77 0 0 0-.76.652l-.912 5.79a.641.641 0 0 1-.633.541l-.569.158Z"
                />
                <path
                  fill="#003087"
                  d="M19.354 8.21c-.075.477-.175.973-.303 1.488-.99 3.98-3.516 5.362-6.995 5.362H10.29a.86.86 0 0 0-.85.728l-.907 5.75-.257 1.63a.452.452 0 0 0 .446.523h3.133a.754.754 0 0 0 .745-.638l.03-.16.59-3.74.038-.207a.754.754 0 0 1 .745-.638h.47c3.04 0 5.42-1.235 6.115-4.808.29-1.49.14-2.734-.627-3.61a2.99 2.99 0 0 0-.611-.68Z"
                />
              </svg>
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
      </div>
    </div>
  );
}
