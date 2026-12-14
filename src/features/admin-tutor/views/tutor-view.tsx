"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { getAllSettingsApi, updateSettingApi } from "@/services/api/settings";
import { ToastNotification } from "@/components/ui/toast-notification";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";
import {
  INITIAL_TUTOR_POLICY_CONFIG,
  ORDERED_TUTOR_TIERS,
  TUTOR_POLICY_SETTING_KEY,
} from "../data/defaults";
import {
  TutorPolicyConfig,
  TutorTierKey,
  TutorTierPolicy,
} from "../types";
import { TutorTierGrid } from "../components/tier-grid";
import { TutorGlobalRulesCard } from "../components/global-rules-card";

function TutorPolicySkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 rounded-2xl bg-card border border-border-default" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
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
  const [showDeployConfirm, setShowDeployConfirm] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);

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
          const parsed = JSON.parse(item.value) as Omit<Partial<TutorPolicyConfig>, "tiers"> & {
            quota_mode?: string;
            global_daily_tokens_cap?: number;
            tiers?: Record<
              string,
              Partial<TutorTierPolicy> & { daily_speech_limit?: number; daily_tokens_limit?: number }
            >;
          };
          // eslint-disable-next-line @typescript-eslint/no-unused-vars -- claves legacy omitidas a propósito del merge
          const { quota_mode: _legacyQuotaMode, global_daily_tokens_cap: _legacyGlobalTokensCap, ...restParsed } = parsed;
          const normalizedTiers = { ...INITIAL_TUTOR_POLICY_CONFIG.tiers };
          for (const key of ORDERED_TUTOR_TIERS) {
            const rawTier = parsed.tiers?.[key];
            if (!rawTier) continue;
            const {
              daily_speech_limit: legacySpeechLimit,
              // eslint-disable-next-line @typescript-eslint/no-unused-vars -- clave legacy omitida a propósito del merge
              daily_tokens_limit: _legacyTierTokensLimit,
              ...restTier
            } = rawTier;
            normalizedTiers[key] = {
              ...normalizedTiers[key],
              ...restTier,
              cloud_voice_enabled:
                rawTier.cloud_voice_enabled ??
                (typeof legacySpeechLimit === "number"
                  ? legacySpeechLimit > 0
                  : normalizedTiers[key].cloud_voice_enabled),
            };
          }
          const merged: TutorPolicyConfig = {
            ...INITIAL_TUTOR_POLICY_CONFIG,
            ...restParsed,
            tiers: normalizedTiers,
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
    setPolicy(next);
  };

  const handleDeployPolicy = async (): Promise<boolean> => {
    setIsSaving(true);
    setDeployError(null);
    const { error } = await updateSettingApi(
      TUTOR_POLICY_SETTING_KEY,
      JSON.stringify(policy)
    );
    setIsSaving(false);
    if (error) {
      const message = `Error al guardar límites de Tutor IA: ${error}`;
      setDeployError(message);
      triggerToast(message);
      return false;
    }
    setSavedPolicy(policy);
    triggerToast("Límites de Tutor IA actualizados en tiempo real.");
    return true;
  };

  const handleConfirmDeploy = async () => {
    const ok = await handleDeployPolicy();
    if (ok) setShowDeployConfirm(false);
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
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Política Activa de Tutor IA</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-brand/15 text-emerald-brand font-bold">
                      Tiempo Real
                    </span>
                  </h2>
                  <p className="text-xs text-slate-muted mt-0.5">
                    Control único por mensajes diarios en cada plan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeployError(null);
                  setShowDeployConfirm(true);
                }}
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
          </div>

          <section aria-label="Cuotas y voz por plan" className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-white">Cuotas y voz por plan</h2>
              <p className="text-xs text-slate-muted leading-relaxed mt-1">
                Rige el nivel de mayor prioridad: Suscripción → Cursos comprados → Prueba → Gratuito (si está
                pausado, baja al siguiente habilitado).
              </p>
            </div>
            <TutorTierGrid policy={policy} onChangeTier={handleChangeTier} />
          </section>

          <section aria-label="Modelo y protección de costos" className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-white">Modelo y protección de costos</h2>
              <p className="text-xs text-slate-muted leading-relaxed mt-1">
                Ajustes para todos los planes: cómo responde y recuerda el tutor, y los topes globales de
                mensajes y audios.
              </p>
            </div>
            <TutorGlobalRulesCard policy={policy} onUpdatePolicy={handleUpdateGlobalPolicy} />
          </section>
        </>
      )}

      <ConfirmActionModal
        isOpen={showDeployConfirm}
        title="Desplegar reglas del Tutor IA"
        description="Los nuevos límites diarios y las capacidades por plan se aplicarán en tiempo real para todos los estudiantes."
        confirmLabel="Desplegar reglas"
        submittingLabel="Desplegando..."
        variant={CONFIRM_ACTION_VARIANT.WARNING}
        isSubmitting={isSaving}
        errorMsg={deployError}
        onClose={() => setShowDeployConfirm(false)}
        onConfirm={handleConfirmDeploy}
      />
    </div>
  );
}
