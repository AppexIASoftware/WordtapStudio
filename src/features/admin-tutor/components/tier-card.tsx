"use client";

import { InfoTooltip } from "@/components/ui/info-tooltip";
import { TUTOR_TIER_META } from "../data/defaults";
import { TUTOR_TIER_HELP } from "../data/help";
import {
  TUTOR_QUOTA_MODE,
  TUTOR_TIER_KEY,
  TUTOR_TTS_MODE,
  TutorPolicyConfig,
  TutorTierKey,
  TutorTierPolicy,
} from "../types";
import {
  deriveAutoSpeechFromTurns,
  deriveAutoTokensFromTurns,
  deriveEstimatedTurnsFromTokens,
  estimateTokensPerTurn,
} from "../utils/quota-estimator";

interface TierCardProps {
  tierKey: TutorTierKey;
  policy: TutorPolicyConfig;
  isManual: boolean;
  onToggleManual: () => void;
  onChange: (next: TutorTierPolicy) => void;
}

type SpeechChoice = "auto" | "native" | "manual";

function inferSpeechChoice(
  tier: TutorTierPolicy,
  effectiveTurns: number,
  ttsMode: TutorPolicyConfig["tts_mode"]
): SpeechChoice {
  if (tier.daily_speech_limit === 0) return "native";
  if (tier.daily_speech_limit === deriveAutoSpeechFromTurns(effectiveTurns, ttsMode)) {
    return "auto";
  }
  return "manual";
}

/** Tarjeta individual editable de cuota y capacidades para un nivel de acceso. */
export function TutorTierCard({
  tierKey,
  policy,
  isManual,
  onToggleManual,
  onChange,
}: TierCardProps) {
  const meta = TUTOR_TIER_META[tierKey];
  const tier = policy.tiers[tierKey];
  const tipAlign = tierKey === TUTOR_TIER_KEY.SUBSCRIPTION ? "right" : "left";
  const isTokensPrimary = policy.quota_mode === TUTOR_QUOTA_MODE.TOKENS;

  const perTurn = estimateTokensPerTurn(
    tier.max_input_chars,
    policy.max_history_turns,
    policy.max_output_tokens
  );
  const estimatedTurns = isTokensPrimary
    ? deriveEstimatedTurnsFromTokens(tier.daily_tokens_limit, policy, tier.max_input_chars)
    : tier.daily_turns_limit;
  const speechChoice = inferSpeechChoice(tier, estimatedTurns, policy.tts_mode);

  const updateFromTurns = (nextTurns: number, nextMaxChars = tier.max_input_chars) => {
    const safeTurns = Math.max(0, nextTurns);
    const nextTokens = isManual
      ? tier.daily_tokens_limit
      : deriveAutoTokensFromTurns(safeTurns, policy, nextMaxChars);
    const nextSpeech =
      speechChoice === "native"
        ? 0
        : speechChoice === "manual"
          ? tier.daily_speech_limit
          : deriveAutoSpeechFromTurns(safeTurns, policy.tts_mode);
    onChange({
      ...tier,
      max_input_chars: nextMaxChars,
      daily_turns_limit: safeTurns,
      daily_tokens_limit: nextTokens,
      daily_speech_limit: nextSpeech,
    });
  };

  const updateFromTokens = (nextTokens: number, nextMaxChars = tier.max_input_chars) => {
    const safeTokens = Math.max(0, nextTokens);
    const estTurns = deriveEstimatedTurnsFromTokens(safeTokens, policy, nextMaxChars);
    const nextSpeech =
      speechChoice === "native"
        ? 0
        : speechChoice === "manual"
          ? tier.daily_speech_limit
          : deriveAutoSpeechFromTurns(estTurns, policy.tts_mode);
    onChange({
      ...tier,
      max_input_chars: nextMaxChars,
      daily_tokens_limit: safeTokens,
      daily_turns_limit: isManual ? tier.daily_turns_limit : estTurns,
      daily_speech_limit: nextSpeech,
    });
  };

  const handleSpeechChoice = (nextChoice: SpeechChoice) => {
    if (nextChoice === "native") {
      onChange({ ...tier, daily_speech_limit: 0 });
      return;
    }
    if (nextChoice === "auto") {
      onChange({
        ...tier,
        daily_speech_limit: deriveAutoSpeechFromTurns(estimatedTurns, policy.tts_mode),
      });
      return;
    }
    onChange({
      ...tier,
      daily_speech_limit: Math.max(1, tier.daily_speech_limit || estimatedTurns || 5),
    });
  };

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
          {!isTokensPrimary ? (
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
                onChange={(e) => updateFromTurns(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none disabled:opacity-50"
              />
            </div>
          ) : (
            <div>
              <label className="flex items-center gap-1 text-[11px] text-slate-subtle mb-1">
                <span>Tokens / día</span>
                <InfoTooltip {...TUTOR_TIER_HELP.daily_tokens_limit} align={tipAlign} />
              </label>
              <input
                type="number"
                min={0}
                max={2000000}
                step={500}
                disabled={!tier.enabled}
                value={tier.daily_tokens_limit}
                onChange={(e) => updateFromTokens(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-mono focus:border-emerald-brand focus:outline-none disabled:opacity-50"
              />
            </div>
          )}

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
                const nextChars = Math.max(100, parseInt(e.target.value, 10) || 400);
                if (isTokensPrimary) {
                  updateFromTokens(tier.daily_tokens_limit, nextChars);
                } else {
                  updateFromTurns(tier.daily_turns_limit, nextChars);
                }
              }}
              className="w-full bg-canvas border border-border-default rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="p-2 rounded-xl bg-canvas/80 border border-border-default/80 space-y-1 text-[11px]">
            <div className="flex items-center justify-between text-slate-300">
              <span>{isTokensPrimary ? "Equivalente:" : "Escudo tokens:"}</span>
              <span className="font-mono font-semibold text-amber-300">
                {isTokensPrimary
                  ? `≈ ${estimatedTurns} msgs`
                  : `${tier.daily_tokens_limit.toLocaleString()} tok`}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-400 text-[10px]">
              <span>~{perTurn} tok/turno máx.</span>
              <button
                type="button"
                onClick={onToggleManual}
                className="text-emerald-brand hover:underline cursor-pointer"
              >
                {isManual ? "Ocultar manual" : "Ajuste manual"}
              </button>
            </div>
            {isManual && (
              <div className="pt-1.5 mt-1 border-t border-border-default/60">
                <label className="block text-[10px] text-slate-subtle mb-1">
                  {isTokensPrimary ? "Tope turnos respaldo:" : "Tokens / día (manual):"}
                </label>
                <input
                  type="number"
                  min={0}
                  max={isTokensPrimary ? 10000 : 2000000}
                  step={isTokensPrimary ? 1 : 500}
                  disabled={!tier.enabled}
                  value={isTokensPrimary ? tier.daily_turns_limit : tier.daily_tokens_limit}
                  onChange={(e) => {
                    const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                    onChange(
                      isTokensPrimary
                        ? { ...tier, daily_turns_limit: val }
                        : { ...tier, daily_tokens_limit: val }
                    );
                  }}
                  className="w-full bg-card border border-border-default rounded-lg px-2 py-1 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="flex items-center gap-1 text-[11px] text-slate-subtle mb-1">
              <span>Voz en la nube</span>
              <InfoTooltip {...TUTOR_TIER_HELP.daily_speech_limit} align={tipAlign} />
            </label>
            <select
              disabled={!tier.enabled || policy.tts_mode === TUTOR_TTS_MODE.NATIVE_ONLY}
              value={policy.tts_mode === TUTOR_TTS_MODE.NATIVE_ONLY ? "native" : speechChoice}
              onChange={(e) => handleSpeechChoice(e.target.value as SpeechChoice)}
              className="w-full bg-canvas border border-border-default rounded-lg px-2 py-1.5 text-[11px] text-white focus:border-emerald-brand focus:outline-none disabled:opacity-50"
            >
              <option value="auto">
                Auto ({deriveAutoSpeechFromTurns(estimatedTurns, policy.tts_mode)} audios/día)
              </option>
              <option value="native">Solo voz del teléfono (0 cloud)</option>
              <option value="manual">Manual ({tier.daily_speech_limit} audios/día)</option>
            </select>
            {speechChoice === "manual" && policy.tts_mode !== TUTOR_TTS_MODE.NATIVE_ONLY && (
              <input
                type="number"
                min={0}
                max={5000}
                disabled={!tier.enabled}
                value={tier.daily_speech_limit}
                onChange={(e) =>
                  onChange({
                    ...tier,
                    daily_speech_limit: Math.max(0, parseInt(e.target.value, 10) || 0),
                  })
                }
                className="mt-1.5 w-full bg-canvas border border-border-default rounded-lg px-2 py-1 text-xs text-white font-mono focus:border-emerald-brand focus:outline-none"
              />
            )}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-border-default space-y-1.5 text-[11px]">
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
