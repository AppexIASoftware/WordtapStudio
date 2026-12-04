"use client";

import { Save, CreditCard, Lock, Wallet } from "lucide-react";
import { MonetizationTab } from "../types";

/** Banner de la sección y barra de sub-tabs. */
interface MonetizationHeaderProps {
  activeTab: MonetizationTab;
  onTabChange: (tab: MonetizationTab) => void;
  onDeployRules: () => void;
}

export function MonetizationHeader({ activeTab, onTabChange, onDeployRules }: MonetizationHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Monetización, Planes & Publicidad
            </h1>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-brand/10 text-emerald-brand border border-emerald-brand/30">
              Planes • Regalías • Publicidad
            </span>
          </div>
          <p className="text-sm text-slate-muted mt-1 leading-relaxed">
            Control dinámico de los 4 tiers de acceso, calibración remota de Google AdMob y liquidación de regalías docentes.
          </p>
        </div>

        <button
          type="button"
          onClick={onDeployRules}
          className="px-4 py-2 rounded-xl bg-emerald-brand text-canvas font-bold text-xs hover:bg-mint-brand transition-colors cursor-pointer shadow-glow-emerald flex items-center gap-1.5 self-start md:self-auto"
        >
          <Save size={14} />
          <span>Guardar y Desplegar Reglas</span>
        </button>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border-default pb-3 gap-3">
        <div className="flex items-center gap-1 bg-card p-1 rounded-2xl border border-border-default text-xs font-medium">
          <button
            type="button"
            onClick={() => onTabChange("plans")}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === "plans"
                ? "bg-emerald-brand text-canvas shadow-sm"
                : "text-slate-muted hover:text-white"
            }`}
          >
            <CreditCard size={13} />
            <span>Planes & Paywalls (Admin)</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("admob")}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === "admob"
                ? "bg-emerald-brand text-canvas shadow-sm"
                : "text-slate-muted hover:text-white"
            }`}
          >
            <Lock size={12} />
            <span>Publicidad Dinámica AdMob</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("revenue")}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === "revenue"
                ? "bg-emerald-brand text-canvas shadow-sm"
                : "text-slate-muted hover:text-white"
            }`}
          >
            <Wallet size={13} />
            <span>Ingresos &amp; Liquidaciones (PayPal)</span>
          </button>
        </div>
      </div>
    </>
  );
}
