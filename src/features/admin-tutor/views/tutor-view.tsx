"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { getAllSettingsApi, updateSettingApi } from "@/services/api/settings";
import { ToastNotification } from "@/components/ui/toast-notification";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import {
  INITIAL_TUTOR_POLICY_CONFIG,
  ORDERED_TUTOR_TIERS,
  TUTOR_POLICY_SETTING_KEY,
} from "../data/defaults";
import { TUTOR_GLOBAL_HELP } from "../data/help";
import {
  TUTOR_QUOTA_MODE,
  TUTOR_TTS_MODE,
  TutorPolicyConfig,
  TutorQuotaMode,
  TutorTierKey,
  TutorTierPolicy,
} from "../types";
import {
  deriveAutoSpeechFromTurns,
  deriveAutoTokensFromTurns,
  deriveEstimatedTurnsFromTokens,
} from "../utils/quota-estimator";
import { TutorTierGrid } from "../components/tier-grid";
import { TutorGlobalRulesCard } from "../components/global-rules-card";

const QUOTA_MODE_OPTIONS: Array<{
  value: TutorQuotaMode;
  label: string;
  help: string;
}> = [
  {
    value: TUTOR_QUOTA_MODE.BOTH,
    label: "Mensajes + Escudo de Tokens (Recomendado)",
    help: "Editás mensajes y el sistema calcula automáticamente el escudo de tokens y los audios.",
  },
  {
    value: TUTOR_QUOTA_MODE.TURNS,
    label: "Solo por Mensajes",
    help: "Controla únicamente cantidad de mensajes diarios por plan.",
  },
  {
    value: TUTOR_QUOTA_MODE.TOKENS,
    label: "Solo por Tokens",
    help: "Editás presupuesto de tokens y el sistema estima mensajes y audios equivalentes.",
  },
];

function TutorPolicySkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 rounded-2xl bg-card border border-border-default" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-72 rounded-2xl bg-card border border-border-default" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="h-44 rounded-2xl bg-card border border-border-default" />
        <div className="h-44 rounded-2xl bg-card border border-border-default" />
      </div>
    </div>
  );
}

/** Vista administrativa independiente para gobernanza de Tutor IA y cuotas por plan. */
export function TutorView() {
  const [policy, setPolicy] = useState<TutorPolicyConfig>(INITIAL_TUTOR_POLICY_CONFIG);
  const [savedPolicy, setSavedPolicy] = useState<TutorPolicyConfig>(INITIAL_TUTOR_POLICY_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hasChanges = JSON.stringify(policy) !== JSON.stringify(savedPolicy);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    let mounted = true;
    void getAllSettingsApi().then(({ data }) => {
      if (!mounted) return;
      const item = data?.find((s) => s.key === TUTOR_POLICY_SETTING_KEY);
      if (item?.value) {
        try {
          const parsed = JSON.parse(item.value) as Partial<TutorPolicyConfig>;
          const merged: TutorPolicyConfig = {
            ...INITIAL_TUTOR_POLICY_CONFIG,
            ...parsed,
            tiers: {
              ...INITIAL_TUTOR_POLICY_CONFIG.tiers,
              ...(parsed.tiers ?? {}),
            },
          };
          setPolicy(merged);
          setSavedPolicy(merged);
        } catch {
          // Mantiene defaults si el JSON remoto estuviera vacío o malformado.
        }
      }
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleChangeTier = (tierKey: TutorTierKey, next: TutorTierPolicy) => {
    setPolicy((prev) => ({
      ...prev,
      tiers: {
        ...prev.tiers,
        [tierKey]: next,
      },
    }));
  };

  const handleUpdateGlobalPolicy = (next: TutorPolicyConfig) => {
    // Recalcula automáticamente tokens y audios de los planes si cambiaron los parámetros del modelo o TTS.
    const modelChanged =
      next.max_output_tokens !== policy.max_output_tokens ||
      next.max_history_turns !== policy.max_history_turns;
    const ttsChanged = next.tts_mode !== policy.tts_mode;
    const modeChanged = next.quota_mode !== policy.quota_mode;

    if (!modelChanged && !ttsChanged && !modeChanged) {
      setPolicy(next);
      return;
    }

    const updatedTiers = { ...next.tiers };
    for (const key of ORDERED_TUTOR_TIERS) {
      const current = updatedTiers[key];
      const estTurns =
        next.quota_mode === TUTOR_QUOTA_MODE.TOKENS
          ? deriveEstimatedTurnsFromTokens(current.daily_tokens_limit, next, current.max_input_chars)
          : current.daily_turns_limit;

      const updated: TutorTierPolicy = { ...current };
      if (modelChanged && next.quota_mode !== TUTOR_QUOTA_MODE.TOKENS) {
        updated.daily_tokens_limit = deriveAutoTokensFromTurns(
          current.daily_turns_limit,
          next,
          current.max_input_chars
        );
      }
      if (ttsChanged) {
        if (next.tts_mode === TUTOR_TTS_MODE.NATIVE_ONLY) {
          updated.daily_speech_limit = 0;
        } else if (current.daily_speech_limit === 0) {
          updated.daily_speech_limit = deriveAutoSpeechFromTurns(estTurns, next.tts_mode);
        }
      }
      updatedTiers[key] = updated;
    }
    setPolicy({ ...next, tiers: updatedTiers });
  };

  const handleDeployPolicy = async () => {
    setIsSaving(true);
    const { error } = await updateSettingApi(
      TUTOR_POLICY_SETTING_KEY,
      JSON.stringify(policy)
    );
    setIsSaving(false);
    if (error) {
      triggerToast(`Error al guardar límites de Tutor IA: ${error}`);
      return;
    }
    setSavedPolicy(policy);
    triggerToast("Límites de Tutor IA actualizados en tiempo real.");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <ToastNotification message={toastMessage} variant="purple" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Tutor IA &amp; Cuotas de Uso
            </h1>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-brand/10 text-emerald-brand border border-emerald-brand/30">
              Suscripciones • Aulas • Control de Costos
            </span>
          </div>
          <p className="text-sm text-slate-muted mt-1 leading-relaxed">
            Configura un solo límite principal por plan y el sistema calcula automáticamente tokens y audios en la nube sin modificar código fuente.
          </p>
        </div>
      </div>

      {isLoading ? (
        <TutorPolicySkeleton />
      ) : (
        <>
          <div className="p-4 rounded-2xl bg-canvas border border-border-default space-y-4 shadow-card-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-brand/10 text-emerald-brand flex items-center justify-center font-bold">
                  <Bot size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Política Activa de Tutor IA</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-brand/15 text-emerald-brand font-bold">
                      Tiempo Real
                    </span>
                  </h3>
                  <p className="text-xs text-slate-muted">
                    Elige si deseas controlar por mensajes o por tokens; el resto se ajusta automáticamente.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDeployPolicy}
                disabled={!hasChanges || isSaving}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-colors flex-shrink-0 ${
                  hasChanges && !isSaving
                    ? "bg-emerald-brand text-canvas hover:bg-mint-brand cursor-pointer shadow-glow-emerald"
                    : "bg-card text-slate-muted border border-border-default cursor-not-allowed"
                }`}
              >
                {isSaving
                  ? "Guardando..."
                  : hasChanges
                    ? "Guardar y Desplegar Reglas"
                    : "Sin cambios pendientes"}
              </button>
            </div>

            <div className="pt-3 border-t border-border-default space-y-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-slate-subtle">
                  Configurar límites por:
                </span>
                <InfoTooltip {...TUTOR_GLOBAL_HELP.quota_mode} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {QUOTA_MODE_OPTIONS.map((opt) => {
                  const selected = policy.quota_mode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleUpdateGlobalPolicy({ ...policy, quota_mode: opt.value })}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? "bg-emerald-brand/15 border-emerald-brand text-white"
                          : "bg-card border-border-default text-slate-muted hover:text-white"
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[11px] leading-snug mt-0.5 opacity-85">
                        {opt.help}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <TutorTierGrid policy={policy} onChangeTier={handleChangeTier} />
          <TutorGlobalRulesCard policy={policy} onUpdatePolicy={handleUpdateGlobalPolicy} />
        </>
      )}
    </div>
  );
}
