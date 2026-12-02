"use client";

import { useState } from "react";
import { AlertCircle, BellRing, Lock, Save, Sliders, X } from "lucide-react";
import { CollapseToggleButton } from "@/features/reinforcement/components/collapse-toggle-button";
import { usePersistedCollapse } from "@/hooks/use-persisted-collapse";
import { ApiSm2Policy, saveAdminSm2PolicyApi } from "@/services/api";

interface Sm2PolicyCardProps {
  policy: ApiSm2Policy;
  canConfigureSm2: boolean;
  onSaved: (updated: ApiSm2Policy) => void;
}

export function Sm2PolicyCard({
  policy,
  canConfigureSm2,
  onSaved,
}: Sm2PolicyCardProps) {
  const [draft, setDraft] = useState<ApiSm2Policy>(policy);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCollapsed, toggleCollapsed] = usePersistedCollapse("wordtap_ui_collapsed_sm2_policy");

  const handleConfirmSave = async () => {
    setIsSubmitting(true);
    setError(null);
    const res = await saveAdminSm2PolicyApi(draft);
    if (res.error || !res.data) {
      setError(res.error || "No se pudo guardar la política global de repaso.");
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
    setConfirmOpen(false);
    onSaved(res.data);
  };

  return (
    <>
      <div className="p-5 rounded-2xl bg-card border border-border-default space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
                <span>Política Global de Repaso y Recordatorios Automáticos</span>
                {isCollapsed && (
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-canvas border border-border-default text-purple-300">
                    Umbral ≥ {draft.critical_fail_threshold}% · {draft.auto_reminder_enabled ? "Aviso activo" : "Aviso pausado"}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-muted">
                Intervalos del algoritmo de repetición espaciada, umbral de
                término crítico y frecuencia del aviso automático.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!canConfigureSm2 ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-canvas border border-border-default text-[11px] font-mono text-slate-muted">
                <Lock className="w-3.5 h-3.5" />
                <span>Solo lectura</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setConfirmOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar configuración</span>
              </button>
            )}
            <CollapseToggleButton
              collapsed={isCollapsed}
              onToggle={toggleCollapsed}
            />
          </div>
        </div>

        {!isCollapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              Facilidad inicial (1.5 – 3.0)
            </span>
            <input
              type="number"
              step="0.05"
              min={1.5}
              max={3.0}
              disabled={!canConfigureSm2}
              value={draft.initial_ease_factor}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  initial_ease_factor: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              Facilidad mínima (1.1 – 2.0)
            </span>
            <input
              type="number"
              step="0.05"
              min={1.1}
              max={2.0}
              disabled={!canConfigureSm2}
              value={draft.min_ease_factor}
              onChange={(e) =>
                setDraft({ ...draft, min_ease_factor: Number(e.target.value) })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              1.er intervalo (días, 1 – 7)
            </span>
            <input
              type="number"
              min={1}
              max={7}
              disabled={!canConfigureSm2}
              value={draft.first_interval_days}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  first_interval_days: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              2.º intervalo (días, 2 – 30)
            </span>
            <input
              type="number"
              min={2}
              max={30}
              disabled={!canConfigureSm2}
              value={draft.second_interval_days}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  second_interval_days: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              Umbral fallo crítico (%, 10 – 90)
            </span>
            <input
              type="number"
              min={10}
              max={90}
              disabled={!canConfigureSm2}
              value={draft.critical_fail_threshold}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  critical_fail_threshold: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              Mín. pendientes para aviso (1 – 50)
            </span>
            <input
              type="number"
              min={1}
              max={50}
              disabled={!canConfigureSm2}
              value={draft.auto_reminder_min_due}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  auto_reminder_min_due: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <label className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5">
            <span className="text-[11px] text-slate-muted block">
              Frecuencia recordatorio (horas, 6 – 168)
            </span>
            <input
              type="number"
              min={6}
              max={168}
              disabled={!canConfigureSm2}
              value={draft.auto_reminder_cooldown_hours}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  auto_reminder_cooldown_hours: Number(e.target.value),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
            />
          </label>

          <div className="p-3 rounded-xl bg-canvas border border-border-default flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] text-slate-muted flex items-center gap-1">
                <BellRing className="w-3 h-3 text-emerald-brand" />
                <span>Aviso automático</span>
              </span>
              <span className="text-xs font-semibold text-white block mt-0.5">
                {draft.auto_reminder_enabled ? "Activo" : "Pausado"}
              </span>
            </div>
            <button
              type="button"
              disabled={!canConfigureSm2}
              onClick={() =>
                setDraft({
                  ...draft,
                  auto_reminder_enabled: !draft.auto_reminder_enabled,
                })
              }
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-50 ${
                draft.auto_reminder_enabled
                  ? "bg-emerald-brand/15 text-emerald-brand border-emerald-brand/30"
                  : "bg-card text-slate-muted border-border-default"
              }`}
            >
              {draft.auto_reminder_enabled ? "Activo" : "Pausado"}
            </button>
          </div>
        </div>
        )}
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-card border border-border-default p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">
                Confirmar política de repaso global
              </h4>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmOpen(false)}
                className="p-1 text-slate-muted hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-light">
              Estos valores aplicarán de inmediato a las evaluaciones de
              vocabulario en toda la plataforma y al envío automático de
              recordatorios cada {draft.auto_reminder_cooldown_hours} horas
              cuando el alumno acumule {draft.auto_reminder_min_due} o más
              términos pendientes.
            </p>
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-canvas border border-border-default text-xs text-slate-light cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleConfirmSave()}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Guardando..." : "Aplicar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
