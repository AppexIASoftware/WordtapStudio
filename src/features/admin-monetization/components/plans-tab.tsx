"use client";

import { DollarSign } from "lucide-react";
import { AdminMonetizationConfig } from "../types";
import { PlanTiersGrid } from "./plan-tiers-grid";
import { RevenueSplitBox } from "./revenue-split-box";
import { GatewaysSection } from "./gateways-section";

/** Sub-tab 1: planes, reparto de ingresos y pasarela activa. */
interface PlansTabProps {
  config: AdminMonetizationConfig;
  setConfig: (next: AdminMonetizationConfig) => void;
  onDeployRules: () => void;
  hasChanges: boolean;
}

export function PlansTab({ config, setConfig, onDeployRules, hasChanges }: PlansTabProps) {
  return (
    <div className="space-y-6">
      {/* Notice Bar */}
      <div className="p-4 rounded-2xl bg-canvas border border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card-soft">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-brand/10 text-emerald-brand flex items-center justify-center font-bold">
            <DollarSign size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Configuración Canónica de Precios & Pasarela PayPal</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-brand/20 text-emerald-brand font-bold">
                Dinámico
              </span>
            </h3>
            <p className="text-xs text-slate-muted">
              Edita tarifas base y tipo de cambio referencial sin alterar manualmente la BD; todos los cobros operan vía PayPal Subscriptions.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDeployRules}
          disabled={!hasChanges}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-colors flex-shrink-0 ${
            hasChanges
              ? "bg-emerald-brand text-canvas hover:bg-mint-brand cursor-pointer shadow-glow-emerald"
              : "bg-card text-slate-muted border border-border-default cursor-not-allowed"
          }`}
        >
          {hasChanges ? "Guardar y Desplegar Reglas" : "Sin cambios pendientes"}
        </button>
      </div>
      <PlanTiersGrid config={config} setConfig={setConfig} />
      <RevenueSplitBox config={config} setConfig={setConfig} />
      <GatewaysSection config={config} />
    </div>
  );
}
