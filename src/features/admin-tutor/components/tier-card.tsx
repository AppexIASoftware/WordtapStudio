"use client";

import { InfoTooltip } from "@/components/ui/info-tooltip";
import { TUTOR_TIER_META } from "../data/defaults";
import { TUTOR_TIER_HELP } from "../data/help";
import {
  TUTOR_TIER_KEY,
  TUTOR_TTS_MODE,
  TutorPolicyConfig,
  TutorTierKey,
  TutorTierPolicy,
} from "../types";

interface TierCardProps {
  tierKey: TutorTierKey;
  policy: TutorPolicyConfig;
  onChange: (next: TutorTierPolicy) => void;
}

/** Tarjeta individual editable de cuota y capacidades para un nivel de acceso. */
export function TutorTierCard({ tierKey, policy, onChange }: TierCardProps) {
  const meta = TUTOR_TIER_META[tierKey];
  const tier = policy.tiers[tierKey];
  const tipAlign = tierKey === TUTOR_TIER_KEY.SUBSCRIPTION ? "right" : "left";
  const cloudVoiceDisabled = !tier.enabled || policy.tts_mode === TUTOR_TTS_MODE.NATIVE_ONLY;

  return (
    <div
      className={`p-4 rounded-2xl bg-card border shadow-card-soft space-y-3 flex flex-col justify-between ${
        meta.highlight
          ? "border-emerald-brand/60 ring-1 ring-emerald-brand/30"
          : "border-border-default"
      } ${!tier.enabled ? "opacity-75" : ""}`}
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${meta.badgeClass}`}>
            {meta.badge}
          </span>
          <div className="flex items-center gap-1.5">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={tier.enabled}
                onChange={(e) => onChange({ ...tier, enabled: e.target.checked })}
                className="accent-emerald-500 rounded"
              />
              <span>{tier.enabled ? "Activo" : "Pausado"}</span>
            </label>
            <InfoTooltip {...TUTOR_TIER_HELP.enabled} align={tipAlign} />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white">{meta.title}</h4>
          <p className="text-[11px] text-slate-muted leading-snug mt-0.5">{meta.subtitle}</p>
        </div>

        <div className="pt-2 border-t border-border-default space-y-2.5 text-xs">
          <div>
            <label className="flex items-center gap-1 text-[11px] text-slate-subtle mb-1">
              <span>Mensajes / día</span>
              <InfoTooltip {...TUTOR_TIER_HELP.daily_turns_limit} align={tipAlign} />
            </label>
            <input
              type="number"
              min={0}
              max={10000}
              disabled={!tier.enabled}
              value={tier.daily_turns_limit}
              onChange={(e) =>
                onChange({ ...tier, daily_turns_limit: Math.min(10000, Math.max(0, parseInt(e.target.value, 10) || 0)) })
              }
              className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-[11px] text-slate-subtle mb-1">
              <span>Máx. letras del alumno</span>
              <InfoTooltip {...TUTOR_TIER_HELP.max_input_chars} align={tipAlign} />
            </label>
            <input
              type="number"
              min={100}
              max={2000}
              step={50}
              disabled={!tier.enabled}
              value={tier.max_input_chars}
              onChange={(e) => {
                const nextChars = Math.min(2000, Math.max(100, parseInt(e.target.value, 10) || 400));
                onChange({ ...tier, max_input_chars: nextChars });
              }}
              className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none disabled:opacity-50"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-border-default space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span>Voz en la nube</span>
            <InfoTooltip {...TUTOR_TIER_HELP.cloud_voice_enabled} align={tipAlign} />
          </span>
          <input
            type="checkbox"
            aria-label={`Voz en la nube ${meta.title}`}
            disabled={cloudVoiceDisabled}
            checked={tier.cloud_voice_enabled}
            onChange={(e) => onChange({ ...tier, cloud_voice_enabled: e.target.checked })}
            className="accent-emerald-500 rounded cursor-pointer disabled:opacity-50"
          />
        </div>
        <div className="flex items-center justify-between text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span>Voz en vivo (manos libres)</span>
            <InfoTooltip {...TUTOR_TIER_HELP.voice_live_enabled} align={tipAlign} />
          </span>
          <input
            type="checkbox"
            aria-label={`Voz en vivo ${meta.title}`}
            disabled={!tier.enabled}
            checked={tier.voice_live_enabled}
            onChange={(e) => onChange({ ...tier, voice_live_enabled: e.target.checked })}
            className="accent-emerald-500 rounded cursor-pointer"
          />
        </div>
        <div className="flex items-center justify-between text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span>Selector de voces premium</span>
            <InfoTooltip {...TUTOR_TIER_HELP.custom_voices_enabled} align={tipAlign} />
          </span>
          <input
            type="checkbox"
            aria-label={`Selector de voces ${meta.title}`}
            disabled={!tier.enabled}
            checked={tier.custom_voices_enabled}
            onChange={(e) => onChange({ ...tier, custom_voices_enabled: e.target.checked })}
            className="accent-emerald-500 rounded cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
