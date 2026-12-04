"use client";

import { useEffect, useState } from "react";
import {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  AdMobConfig,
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
import { useUrlParam } from "@/hooks/use-url-params";
import { MonetizationHeader } from "../components/monetization-header";
import { PlansTab } from "../components/plans-tab";
import { AdmobTab } from "../components/admob-tab";
import { EarningsTab } from "../components/earnings-tab";
import { getCourseAccessModelLabel } from "../utils/payments-helpers";

const MONETIZATION_TABS = ["plans", "admob", "revenue"] as const;

export function MonetizationView() {
  // La pestaña activa vive en la URL para que la vista sea compartible.
  const [activeTab, setActiveTab] = useUrlParam<"plans" | "admob" | "revenue">(
    "tab",
    MONETIZATION_TABS,
    "plans"
  );

  // Configuración de Planes
  const [config, setConfig] = useState<AdminMonetizationConfig>(INITIAL_MONETIZATION_CONFIG);
  const [savedConfig, setSavedConfig] = useState<AdminMonetizationConfig>(INITIAL_MONETIZATION_CONFIG);
  const hasPlanChanges = JSON.stringify(config) !== JSON.stringify(savedConfig);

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

  useEffect(() => {
    let mounted = true;
    void Promise.all([getMonetizationOverviewApi(), getMonetizationPaymentsApi()]).then(
      ([overviewRes, paymentsRes]) => {
        if (!mounted) return;
        if (overviewRes.data) {
          const { plans_config, admob_config, courses: apiCourses } = overviewRes.data;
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
            setCourses(
              apiCourses.map((c) => ({
                id: c.id,
                title: c.title,
                authorId: c.author_id || "",
                authorName: c.author_name || "Docente",
                level: c.level,
                accessTier: c.access_tier,
                model: getCourseAccessModelLabel(c.access_tier),
                sales: c.sales,
                revenueCents: c.revenue_cents ?? 0,
                teacherRevenueCents: c.teacher_revenue_cents ?? 0,
                platformRevenueCents: c.platform_revenue_cents ?? 0,
                price: Number((c.price_cents / 100).toFixed(2)),
              }))
            );
          }
        }
        if (paymentsRes.data) {
          setPaymentsSummary(paymentsRes.data);
        }
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  // Guardar y desplegar reglas canónicas en WordtapAPI
  const handleDeployRules = async () => {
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
      triggerToast(`Error al guardar reglas: ${error}`);
      return;
    }
    setSavedConfig(config);
    triggerToast(
      `¡Reglas guardadas! S/ ${config.subPrice.toFixed(2)} PEN ($${config.subPriceUsd.toFixed(2)} USD en PayPal) • Trial ${config.trialDays}d`
    );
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
      {activeTab === "plans" && (
        <PlansTab
          config={config}
          setConfig={setConfig}
          onDeployRules={handleDeployRules}
          hasChanges={hasPlanChanges}
        />
      )}

      {/* SUB-TAB 2: PUBLICIDAD DINÁMICA ADMOB (BLOQUEADO) */}
      {activeTab === "admob" && <AdmobTab admob={admob} />}

      {/* SUB-TAB 3: INGRESOS & LIQUIDACIONES */}
      {activeTab === "revenue" && (
        <EarningsTab
          config={config}
          courses={courses}
          paymentsSummary={paymentsSummary}
        />
      )}
    </div>
  );
}
