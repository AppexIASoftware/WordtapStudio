"use client";

import { CreditCard, Lock, Wallet } from "lucide-react";
import { MONETIZATION_TAB, MonetizationTab } from "../types";

/** Banner de la sección y barra de sub-tabs. */
interface MonetizationHeaderProps {
  activeTab: MonetizationTab;
  onTabChange: (tab: MonetizationTab) => void;
}

export function MonetizationHeader({ activeTab, onTabChange }: MonetizationHeaderProps) {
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
            Control dinámico de los 4 niveles de acceso, calibración remota de Google AdMob y liquidación de regalías docentes.
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border-default pb-3 gap-3">
        <div className="flex items-center gap-1 bg-card p-1 rounded-2xl border border-border-default text-xs font-medium">
          <button
            type="button"
            onClick={() => onTabChange(MONETIZATION_TAB.PLANS)}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === MONETIZATION_TAB.PLANS
                ? "bg-emerald-brand text-canvas shadow-sm"
                : "text-slate-muted hover:text-white"
            }`}
          >
            <CreditCard size={13} />
            <span>Planes & Paywalls</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange(MONETIZATION_TAB.ADMOB)}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === MONETIZATION_TAB.ADMOB
                ? "bg-emerald-brand text-canvas shadow-sm"
                : "text-slate-muted hover:text-white"
            }`}
          >
            <Lock size={12} />
            <span>Publicidad Dinámica AdMob</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange(MONETIZATION_TAB.REVENUE)}
            className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === MONETIZATION_TAB.REVENUE
                ? "bg-emerald-brand text-canvas shadow-sm"
                : "text-slate-muted hover:text-white"
            }`}
          >
            <Wallet size={13} />
            <span>Ingresos &amp; Liquidaciones</span>
          </button>
        </div>
      </div>
    </>
  );
}
