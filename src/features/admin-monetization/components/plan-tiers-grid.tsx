"use client";

import { AdminMonetizationConfig } from "../types";

/** Los 4 tiers de acceso con sus campos editables. */
interface PlanTiersGridProps {
  config: AdminMonetizationConfig;
  setConfig: (next: AdminMonetizationConfig) => void;
}

export function PlanTiersGrid({ config, setConfig }: PlanTiersGridProps) {
  const updateSubscriptionRates = (nextPen: number, nextFx: number) => {
    const safeFx = nextFx > 0 ? nextFx : 3.75;
    setConfig({
      ...config,
      subPrice: nextPen,
      exchangeRatePen: nextFx,
      subPriceUsd: Math.max(1, Number((nextPen / safeFx).toFixed(2))),
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Tier 1: Free */}
      <div className="p-5 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            NIVEL 1
          </span>
          <span className="text-xs font-bold text-emerald-brand font-mono">$0 USD (Fijo)</span>
        </div>
        <h3 className="text-base font-bold text-white">Plan Gratuito</h3>
        <p className="text-xs text-slate-muted leading-relaxed">
          Financiado con anuncios Google AdMob y vidas recargables.
        </p>
        <div className="pt-2 border-t border-border-default space-y-2 text-xs">
          <div>
            <label className="block text-[11px] text-slate-subtle mb-1">
              Límite de vidas (corazones):
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={config.freeLives}
              onChange={(e) =>
                setConfig({ ...config, freeLives: Math.min(10, Math.max(1, parseInt(e.target.value, 10) || 5)) })
              }
              className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none"
            />
          </div>
          <div className="text-[11px] text-slate-400 space-y-0.5 pt-1">
            <div>• Anuncios cada N juegos (AdMob)</div>
            <div>• Videos para recuperar vidas</div>
          </div>
        </div>
      </div>

      {/* Tier 2: 7-Day Trial */}
      <div className="p-5 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-3 relative">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
            NIVEL 2 • PRUEBA
          </span>
          <span className="text-xs font-bold text-amber-400 font-mono">$0 Prueba PayPal</span>
        </div>
        <h3 className="text-base font-bold text-white">Prueba Gratuita</h3>
        <p className="text-xs text-slate-muted leading-relaxed">
          Validación en PayPal ($0.00 hoy). Auto-renueva a mensual al vencer.
        </p>
        <div className="pt-2 border-t border-border-default space-y-2 text-xs">
          <div>
            <label className="block text-[11px] text-slate-subtle mb-1">
              Días de prueba:
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={3}
                max={30}
                value={config.trialDays}
                onChange={(e) =>
                  setConfig({ ...config, trialDays: Math.min(30, Math.max(3, parseInt(e.target.value, 10) || 7)) })
                }
                className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-mono font-bold focus:border-emerald-brand focus:outline-none"
              />
              <span className="text-[11px] text-slate-400 font-mono">días</span>
            </div>
          </div>
          <div className="text-[11px] text-emerald-brand space-y-0.5 pt-1">
            <div>• $0.00 USD hoy vía PayPal Subscriptions</div>
            <div>• 1 prueba única por estudiante</div>
          </div>
        </div>
      </div>

      {/* Tier 3: Suscripción Mensual */}
      <div className="p-5 rounded-2xl bg-card border border-emerald-brand/60 ring-1 ring-emerald-brand/40 shadow-card-soft space-y-3 relative">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-brand/20 text-emerald-brand">
            NIVEL 3 • PRINCIPAL
          </span>
          <span className="text-xs font-bold text-emerald-brand font-mono">
            S/ {config.subPrice.toFixed(2)} / mes
          </span>
        </div>
        <h3 className="text-base font-bold text-white">Suscripción Mensual</h3>
        <p className="text-xs text-slate-muted leading-relaxed">
          Acceso total sin anuncios. Referencia visible en S/ y cobro vía PayPal en USD.
        </p>
        <div className="pt-2 border-t border-border-default space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-subtle mb-1">
                Precio (S/ PEN):
              </label>
              <div className="relative">
                <span className="absolute left-2 top-1.5 text-slate-400 font-mono font-bold text-[11px]">
                  S/
                </span>
                <input
                  type="number"
                  step="0.50"
                  min="5.00"
                  max="500.00"
                  value={config.subPrice}
                  onChange={(e) => {
                    const nextPen = Math.min(500, Math.max(5, parseFloat(e.target.value) || 29.9));
                    updateSubscriptionRates(nextPen, config.exchangeRatePen);
                  }}
                  className="w-full bg-canvas border border-border-default rounded-lg pl-7 pr-2 py-1.5 text-xs text-white font-mono font-bold focus:border-emerald-brand focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-subtle mb-1">
                Tasa PEN / USD:
              </label>
              <input
                type="number"
                step="0.05"
                min="1.00"
                max="20.00"
                value={config.exchangeRatePen}
                onChange={(e) => {
                  const nextFx = Math.min(20, Math.max(1, parseFloat(e.target.value) || 3.75));
                  updateSubscriptionRates(config.subPrice, nextFx);
                }}
                className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-mono font-bold focus:border-emerald-brand focus:outline-none"
              />
            </div>
          </div>
          <div className="text-[11px] text-mint-brand space-y-0.5 pt-1">
            <div>• Cobro PayPal: ${config.subPriceUsd.toFixed(2)} USD / mes</div>
            <div>• Vidas infinitas y catálogo completo</div>
          </div>
        </div>
      </div>

      {/* Tier 4: Ventas de Cursos */}
      <div className="p-5 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
            NIVEL 4 • INDIVIDUAL
          </span>
          <span className="text-xs font-bold text-purple-400 font-mono">Rango Docente</span>
        </div>
        <h3 className="text-base font-bold text-white">Ventas de Cursos</h3>
        <p className="text-xs text-slate-muted leading-relaxed">
          Cursos individuales con precio autónomo fijado por profesores.
        </p>
        <div className="pt-2 border-t border-border-default space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-subtle mb-1">
                Precio mínimo:
              </label>
              <input
                type="number"
                step="1"
                value={config.courseMin}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    courseMin: Math.max(1, parseFloat(e.target.value) || 4.99),
                  })
                }
                className="w-full bg-canvas border border-border-default rounded-lg px-2 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-subtle mb-1">
                Precio máximo:
              </label>
              <input
                type="number"
                step="1"
                value={config.courseMax}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    courseMax: Math.max(1, parseFloat(e.target.value) || 99.99),
                  })
                }
                className="w-full bg-canvas border border-border-default rounded-lg px-2 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none"
              />
            </div>
          </div>
          <div className="text-[11px] text-slate-300 space-y-0.5 pt-1">
            <div>• Desbloqueo vitalicio de curso</div>
            <div>• Reparto {config.teacherSplit}% Docente / {config.platformSplit}% App</div>
          </div>
        </div>
      </div>
    </div>
  );
}
