"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  AdMobConfig,
  MONETIZATION_TAB,
  MonetizationTab,
  TeacherCoursePricing,
} from "../types";
import {
  INITIAL_MONETIZATION_CONFIG,
  INITIAL_ADMOB_CONFIG,
} from "../data/monetization-data";
import {
  getMonetizationOverviewApi,
  getMonetizationPaymentsApi,
} from "@/services/api/monetization";
import { updateSettingApi } from "@/services/api/settings";
import { ToastNotification } from "@/components/ui/toast-notification";
import { ConfirmActionModal, CONFIRM_ACTION_VARIANT } from "@/components/ui/confirm-action-modal";
import { useUrlParam } from "@/hooks/use-url-params";
import { MonetizationHeader } from "../components/monetization-header";
import { PlansTab } from "../components/plans-tab";
import { AdmobTab } from "../components/admob-tab";
import { EarningsTab } from "../components/earnings-tab";
import { mapOverviewCourses } from "../utils/payments-helpers";

const MONETIZATION_TABS = [
  MONETIZATION_TAB.PLANS,
  MONETIZATION_TAB.ADMOB,
  MONETIZATION_TAB.REVENUE,
] as const;

export function MonetizationView() {
  // La pestaña activa vive en la URL para que la vista sea compartible.
  const [activeTab, setActiveTab] = useUrlParam<MonetizationTab>(
    "tab",
    MONETIZATION_TABS,
    MONETIZATION_TAB.PLANS
  );

  // Configuración de Planes
  const [config, setConfig] = useState<AdminMonetizationConfig>(INITIAL_MONETIZATION_CONFIG);
  const [savedConfig, setSavedConfig] = useState<AdminMonetizationConfig>(INITIAL_MONETIZATION_CONFIG);
  const hasPlanChanges = JSON.stringify(config) !== JSON.stringify(savedConfig);
  const [showDeployConfirm, setShowDeployConfirm] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);

  // Configuración de AdMob
  const [admob, setAdmob] = useState<AdMobConfig>(INITIAL_ADMOB_CONFIG);

  // Cursos Docente y Pagos reales
  const [courses, setCourses] = useState<TeacherCoursePricing[]>([]);
  const [paymentsSummary, setPaymentsSummary] = useState<AdminBillingPaymentsSummary | null>(null);

  // Toast flotante
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const applyMonetizationData = useCallback(
    (
      overviewData: Awaited<ReturnType<typeof getMonetizationOverviewApi>>["data"],
      paymentsData: Awaited<ReturnType<typeof getMonetizationPaymentsApi>>["data"]
    ) => {
      if (overviewData) {
        const { plans_config, admob_config, courses: apiCourses } = overviewData;
        const nextConfig: AdminMonetizationConfig = {
          ...INITIAL_MONETIZATION_CONFIG,
          ...plans_config,
          gateways: {
            paypal: {
              ...INITIAL_MONETIZATION_CONFIG.gateways.paypal,
              ...(plans_config.gateways?.paypal ?? {}),
            },
          },
        };
        setConfig(nextConfig);
        setSavedConfig(nextConfig);
        if (admob_config) {
          setAdmob(admob_config);
        }
        if (Array.isArray(apiCourses)) {
          setCourses(mapOverviewCourses(apiCourses));
        }
      }
      if (paymentsData) {
        setPaymentsSummary(paymentsData);
      }
    },
    []
  );

  const loadMonetization = useCallback(async () => {
    const [overviewRes, paymentsRes] = await Promise.all([
      getMonetizationOverviewApi(),
      getMonetizationPaymentsApi(),
    ]);
    applyMonetizationData(overviewRes.data, paymentsRes.data);
  }, [applyMonetizationData]);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      getMonetizationOverviewApi(),
      getMonetizationPaymentsApi(),
    ]).then(([overviewRes, paymentsRes]) => {
      if (!mounted) return;
      applyMonetizationData(overviewRes.data, paymentsRes.data);
    });
    return () => {
      mounted = false;
    };
  }, [applyMonetizationData]);

  // Guardar y desplegar reglas canónicas en WordtapAPI
  const handleDeployRules = async (): Promise<boolean> => {
    setIsDeploying(true);
    setDeployError(null);
    try {
      const payload = {
        subPrice: config.subPrice,
        subPriceUsd: config.subPriceUsd,
        exchangeRatePen: config.exchangeRatePen,
        trialDays: config.trialDays,
        freeLives: config.freeLives,
        courseMin: config.courseMin,
        courseMax: config.courseMax,
        teacherSplit: config.teacherSplit,
        platformSplit: config.platformSplit,
        currency: "PEN",
        gateways: config.gateways,
      };
      const { error } = await updateSettingApi(
        "monetization_plans_config",
        JSON.stringify(payload)
      );
      if (error) {
        const message = `Error al guardar reglas: ${error}`;
        setDeployError(message);
        triggerToast(message);
        return false;
      }
      setSavedConfig(config);
      triggerToast(
        `¡Reglas guardadas! S/ ${config.subPrice.toFixed(2)} PEN ($${config.subPriceUsd.toFixed(2)} USD en PayPal) • Trial ${config.trialDays}d`
      );
      return true;
    } catch {
      const message = "No fue posible comunicarse con el servidor.";
      setDeployError(message);
      triggerToast(message);
      return false;
    } finally {
      setIsDeploying(false);
    }
  };

  const handleConfirmDeploy = async () => {
    const ok = await handleDeployRules();
    if (ok) setShowDeployConfirm(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Toast flotante */}
      <ToastNotification message={toastMessage} variant="purple" />

      <MonetizationHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* SUB-TAB 1: PLANES & PAYWALLS */}
      {activeTab === MONETIZATION_TAB.PLANS && (
        <PlansTab
          config={config}
          setConfig={setConfig}
          onDeployRules={() => {
            setDeployError(null);
            setShowDeployConfirm(true);
          }}
          hasChanges={hasPlanChanges}
        />
      )}

      {/* SUB-TAB 2: PUBLICIDAD DINÁMICA ADMOB (BLOQUEADO) */}
      {activeTab === MONETIZATION_TAB.ADMOB && <AdmobTab admob={admob} />}

      {/* SUB-TAB 3: INGRESOS & LIQUIDACIONES */}
      {activeTab === MONETIZATION_TAB.REVENUE && (
        <EarningsTab
          config={config}
          courses={courses}
          paymentsSummary={paymentsSummary}
          onRefresh={loadMonetization}
          onNotify={triggerToast}
        />
      )}

      <ConfirmActionModal
        isOpen={showDeployConfirm}
        title="Desplegar reglas de monetización"
        description={`Se aplicarán en producción las nuevas reglas comerciales: suscripción S/ ${config.subPrice.toFixed(2)} PEN y prueba gratuita de ${config.trialDays} días.`}
        confirmLabel="Desplegar reglas"
        submittingLabel="Desplegando..."
        variant={CONFIRM_ACTION_VARIANT.WARNING}
        isSubmitting={isDeploying}
        errorMsg={deployError}
        onClose={() => setShowDeployConfirm(false)}
        onConfirm={handleConfirmDeploy}
      />
    </div>
  );
}
