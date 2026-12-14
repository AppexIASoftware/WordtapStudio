"use client";

import { useState } from "react";
import { AlertCircle, BellRing, Lock, Save, Sliders, X } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { CollapseToggleButton } from "@/features/reinforcement/components/collapse-toggle-button";
import { usePersistedCollapse } from "@/hooks/use-persisted-collapse";
import { ApiSm2Policy, saveAdminSm2PolicyApi } from "@/services/api";

interface Sm2PolicyCardProps {
  policy: ApiSm2Policy;
  canConfigureSm2: boolean;
  onSaved: (updated: ApiSm2Policy) => void;
}

type NumericPolicyKey =
  | "initial_ease_factor"
  | "min_ease_factor"
  | "first_interval_days"
  | "second_interval_days"
  | "critical_fail_threshold"
  | "auto_reminder_min_due"
  | "auto_reminder_cooldown_hours";

const NUMERIC_POLICY_FIELDS: Array<{
  key: NumericPolicyKey;
  label: string;
  min: number;
  max: number;
  step?: string;
  title: string;
  description: string;
  example: string;
  align?: "left" | "right";
}> = [
  {
    key: "initial_ease_factor",
    label: "Facilidad inicial (1.5 – 3.0)",
    min: 1.5,
    max: 3.0,
    step: "0.05",
    title: "Facilidad inicial",
    description:
      "Multiplicador con el que arranca cada palabra nueva para espaciar repasos. Rango 1.5–3.0: debajo de 1.5 repite demasiado rápido; arriba de 3.0 el alumno olvida antes del repaso (2.5 es el estándar SM-2).",
    example: "Con 2.5, un intervalo de 6 días pasa a ~15 días si acierta.",
  },
  {
    key: "min_ease_factor",
    label: "Facilidad mínima (1.1 – 2.0)",
    min: 1.1,
    max: 2.0,
    step: "0.05",
    title: "Facilidad mínima",
    description:
      "Piso mínimo al que baja la facilidad cuando el alumno falla seguido. Rango 1.1–2.0: 1.1 garantiza que el intervalo siga creciendo al menos un poco; 1.3 evita atascos eternos.",
    example: "Con 1.3, aunque falle varias veces, no baja de 1.3x.",
  },
  {
    key: "first_interval_days",
    label: "1.er intervalo (días, 1 – 7)",
    min: 1,
    max: 7,
    title: "Primer intervalo",
    description:
      "Días de espera para el primer repaso tras aprender una palabra nueva. Rango 1–7: el primer refuerzo debe ocurrir dentro de la primera semana para fijar memoria.",
    example: "Con 1, estudia hoy y repasa mañana.",
  },
  {
    key: "second_interval_days",
    label: "2.º intervalo (días, 2 – 30)",
    min: 2,
    max: 30,
    title: "Segundo intervalo",
    description:
      "Días hasta el segundo repaso si acertó el primero. Rango 2–30: consolida a mediano plazo (entre 2 días y 1 mes) antes de multiplicar por la facilidad.",
    example: "Con 6, vuelve a ver la palabra 6 días después del 1.er repaso.",
    align: "right",
  },
  {
    key: "critical_fail_threshold",
    label: "Umbral fallo crítico (%, 10 – 90)",
    min: 10,
    max: 90,
    title: "Umbral de fallo crítico",
    description:
      "Porcentaje mínimo de error para marcar una palabra en rojo como crítica. Rango 10–90%: debajo de 10% genera falsas alarmas por errores aislados; arriba de 90% alerta muy tarde.",
    example: "Con 40%, si falla 4 de 10 intentos aparece en Términos Críticos.",
  },
  {
    key: "auto_reminder_min_due",
    label: "Mín. pendientes para aviso (1 – 50)",
    min: 1,
    max: 50,
    title: "Mínimo de pendientes para aviso",
    description:
      "Cantidad de palabras vencidas necesarias para disparar un recordatorio. Rango 1–50: evita molestar por 1 o 2 palabras sueltas o acumular demasiadas sin avisar.",
    example: "Con 3, recibe aviso recién al juntar 3 repasos pendientes.",
  },
  {
    key: "auto_reminder_cooldown_hours",
    label: "Frecuencia recordatorio (horas, 6 – 168)",
    min: 6,
    max: 168,
    title: "Frecuencia del recordatorio",
    description:
      "Horas mínimas de espera entre dos avisos automáticos. Rango 6–168h: desde máximo 4 avisos al día (6h) hasta 1 por semana (168h) para evitar spam.",
    example: "Con 6, si ya recibió aviso a las 10:00 no recibe otro hasta las 16:00.",
  },
];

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
    const invalidField = NUMERIC_POLICY_FIELDS.find((field) => {
      const value = Number(draft[field.key]);
      return !Number.isFinite(value) || value < field.min || value > field.max;
    });
    if (invalidField) {
      setError(
        `Revisá ${invalidField.label}: debe estar entre ${invalidField.min} y ${invalidField.max}.`
      );
      return;
    }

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
            {NUMERIC_POLICY_FIELDS.map((field) => (
              <div
                key={field.key}
                className="p-3 rounded-xl bg-canvas border border-border-default space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`sm2-${field.key}`}
                    className="text-[11px] text-slate-muted"
                  >
                    {field.label}
                  </label>
                  <InfoTooltip
                    title={field.title}
                    description={field.description}
                    example={field.example}
                    align={field.align}
                  />
                </div>
                <input
                  id={`sm2-${field.key}`}
                  type="number"
                  step={field.step}
                  min={field.min}
                  max={field.max}
                  disabled={!canConfigureSm2}
                  value={draft[field.key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      [field.key]: Number(e.target.value),
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg bg-card border border-border-default text-white font-mono disabled:opacity-60"
                />
              </div>
            ))}

            <div className="p-3 rounded-xl bg-canvas border border-border-default flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-muted flex items-center gap-1">
                    <BellRing className="w-3 h-3 text-emerald-brand" />
                    <span>Aviso automático</span>
                  </span>
                  <InfoTooltip
                    title="Aviso automático"
                    description="Activa o pausa el envío automático de notificaciones cuando un alumno acumula repasos vencidos. Útil para silenciar avisos globales durante mantenimientos o pruebas."
                    example="En Pausado, ningún alumno recibe avisos aunque supere el mínimo."
                    align="right"
                  />
                </div>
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
