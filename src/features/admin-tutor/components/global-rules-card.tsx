"use client";

import { useId } from "react";
import { ShieldCheck, Sliders, Volume2 } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { TUTOR_GLOBAL_HELP, type TutorHelpItem } from "../data/help";
import { TUTOR_TTS_MODE, TutorPolicyConfig, TutorTtsMode } from "../types";

interface GlobalRulesCardProps {
  policy: TutorPolicyConfig;
  onUpdatePolicy: (next: TutorPolicyConfig) => void;
}

interface NumberSettingFieldProps {
  label: string;
  help: TutorHelpItem;
  hint: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  fallback: number;
  align?: "left" | "right";
  valueClass?: string;
  onChange: (next: number) => void;
}

function NumberSettingField({
  label,
  help,
  hint,
  value,
  min,
  max,
  step,
  fallback,
  align = "left",
  valueClass = "text-white",
  onChange,
}: NumberSettingFieldProps) {
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;

  return (
    <div>
      <label htmlFor={fieldId} className="flex items-center gap-1 text-[11px] font-medium text-slate-subtle mb-1">
        <span>{label}</span>
        <InfoTooltip {...help} align={align} />
      </label>
      <input
        id={fieldId}
        type="number"
        inputMode="numeric"
        aria-describedby={hintId}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10);
          onChange(Number.isNaN(parsed) ? fallback : Math.min(max, Math.max(min, parsed)));
        }}
        className={`w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums focus:border-emerald-brand focus:ring-2 focus:ring-emerald-brand/20 focus:outline-none ${valueClass}`}
      />
      <p id={hintId} className="text-[10px] text-slate-subtle mt-1 leading-snug">
        {hint}
      </p>
    </div>
  );
}

/** Escudo global diario de costos y parámetros técnicos avanzados del modelo. */
export function TutorGlobalRulesCard({
  policy,
  onUpdatePolicy,
}: GlobalRulesCardProps) {
  const ttsSelectId = useId();
  const ttsHintId = `${ttsSelectId}-hint`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <div className="p-5 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center gap-2">
          <Sliders size={16} className="text-emerald-brand" />
          <h3 className="text-sm font-bold text-white">
            Ajustes avanzados del modelo
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <NumberSettingField
            label="Respuesta más larga"
            help={TUTOR_GLOBAL_HELP.max_output_tokens}
            hint="Tokens por respuesta, no por día."
            value={policy.max_output_tokens}
            min={120}
            max={800}
            fallback={360}
            onChange={(v) => onUpdatePolicy({ ...policy, max_output_tokens: v })}
          />
          <NumberSettingField
            label="Mensajes anteriores que recuerda"
            help={TUTOR_GLOBAL_HELP.max_history_turns}
            hint="Últimos mensajes leídos + resumen previo."
            value={policy.max_history_turns}
            min={1}
            max={12}
            fallback={6}
            onChange={(v) => onUpdatePolicy({ ...policy, max_history_turns: v })}
          />
          <NumberSettingField
            label="Saludo recordado (horas)"
            help={TUTOR_GLOBAL_HELP.cache_ttl_hours}
            hint="Horas que dura el saludo reutilizado."
            value={policy.cache_ttl_hours}
            min={1}
            max={168}
            fallback={24}
            onChange={(v) => onUpdatePolicy({ ...policy, cache_ttl_hours: v })}
          />
          <NumberSettingField
            label="Correcciones guardadas por día"
            help={TUTOR_GLOBAL_HELP.improvements_daily_limit}
            hint="Correcciones que guarda cada alumno por día."
            value={policy.improvements_daily_limit}
            min={0}
            max={200}
            fallback={0}
            align="right"
            onChange={(v) => onUpdatePolicy({ ...policy, improvements_daily_limit: v })}
          />
        </div>

        <p className="text-[11px] text-slate-muted leading-relaxed pt-1 border-t border-border-default">
          Estos valores controlan el largo máximo de las respuestas de la IA, la memoria de la conversación, la caché de saludos y el guardado diario de mejoras.
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-amber-400" />
          <h3 className="text-sm font-bold text-white">
            Protección Global de Costos &amp; Voz
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <NumberSettingField
            label="Tope global mensajes / día"
            help={TUTOR_GLOBAL_HELP.global_daily_turns_cap}
            hint="Suma de toda la plataforma. 0 = sin límite."
            value={policy.global_daily_turns_cap}
            min={0}
            max={1000000}
            fallback={0}
            onChange={(v) => onUpdatePolicy({ ...policy, global_daily_turns_cap: v })}
          />
          <NumberSettingField
            label="Tope global audios / día"
            help={TUTOR_GLOBAL_HELP.global_daily_speech_cap}
            hint="Audios nuevos en la nube por día. 0 = sin límite."
            value={policy.global_daily_speech_cap}
            min={0}
            max={1000000}
            fallback={0}
            align="right"
            onChange={(v) => onUpdatePolicy({ ...policy, global_daily_speech_cap: v })}
          />
        </div>

        <div className="pt-2 border-t border-border-default space-y-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor={ttsSelectId} className="flex items-center gap-1.5 text-[11px] font-mono text-slate-subtle">
              <Volume2 size={13} className="text-emerald-brand" />
              <span>Modo de síntesis de voz (TTS)</span>
            </label>
            <InfoTooltip {...TUTOR_GLOBAL_HELP.tts_mode} />
          </div>
          <select
            id={ttsSelectId}
            aria-describedby={ttsHintId}
            value={policy.tts_mode}
            onChange={(e) =>
              onUpdatePolicy({
                ...policy,
                tts_mode: e.target.value as TutorTtsMode,
              })
            }
            className="w-full bg-canvas border border-border-default rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-brand focus:outline-none"
          >
            <option value={TUTOR_TTS_MODE.CLOUD_WITH_FALLBACK}>
              Voz en la nube con respaldo del dispositivo (Recomendado)
            </option>
            <option value={TUTOR_TTS_MODE.NATIVE_ONLY}>
              Solo voz nativa del dispositivo (Ahorro total de síntesis cloud)
            </option>
          </select>
          <p id={ttsHintId} className="text-[10px] text-slate-subtle leading-snug">
            “Solo voz nativa” pausa al instante el gasto de audio en la nube.
          </p>
        </div>

        <p className="text-[11px] text-slate-muted leading-relaxed pt-1 border-t border-border-default">
          Son frenos de costo total: si un tope global se alcanza antes que el cupo del plan, rige el global
          hasta el día siguiente. Con voz en la nube, el respaldo del dispositivo evita cortes si la síntesis falla.
        </p>
      </div>
    </div>
  );
}
