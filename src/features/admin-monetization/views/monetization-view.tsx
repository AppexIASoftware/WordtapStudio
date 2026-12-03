"use client";

import { useEffect, useState } from "react";
import {
  AdminBillingPaymentsSummary,
  AdminMonetizationConfig,
  AdMobConfig,
  GatewayFilter,
  TeacherCoursePricing,
} from "../types";
import {
  INITIAL_MONETIZATION_CONFIG,
  INITIAL_ADMOB_CONFIG,
  INITIAL_TEACHER_COURSES,
} from "../data/monetization-data";
import {
  getMonetizationOverviewApi,
  getMonetizationPaymentsApi,
} from "@/services/api/monetization";
import { updateSettingApi } from "@/services/api/settings";
import { ToastNotification } from "@/components/ui/toast-notification";
import { CoursePricingModal } from "../components/course-pricing-modal";
import { useUrlParam } from "@/hooks/use-url-params";
import { MonetizationHeader } from "../components/monetization-header";
import { PlansTab } from "../components/plans-tab";
import { AdmobTab } from "../components/admob-tab";
import { EarningsTab } from "../components/earnings-tab";

const MONETIZATION_TABS = ["plans", "admob", "teacher"] as const;

export function MonetizationView() {
  // La pestaña activa vive en la URL para que la vista sea compartible.
  const [activeTab, setActiveTab] = useUrlParam<"plans" | "admob" | "teacher">(
    "tab",
    MONETIZATION_TABS,
    "plans"
  );
  const [selectedGateway, setSelectedGateway] = useState<GatewayFilter>("paypal");

  // Configuración de Planes
  const [config, setConfig] = useState<AdminMonetizationConfig>(INITIAL_MONETIZATION_CONFIG);

  // Configuración de AdMob
  const [admob, setAdmob] = useState<AdMobConfig>(INITIAL_ADMOB_CONFIG);

  // Cursos Docente y Pagos reales
  const [courses, setCourses] = useState<TeacherCoursePricing[]>(INITIAL_TEACHER_COURSES);
  const [paymentsSummary, setPaymentsSummary] = useState<AdminBillingPaymentsSummary | null>(null);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<TeacherCoursePricing | null>(null);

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
          setConfig((prev) => ({
            ...prev,
            ...plans_config,
            gateways: {
              ...prev.gateways,
              ...(plans_config.gateways ?? {}),
            },
          }));
          if (admob_config) {
            setAdmob(admob_config);
          }
          if (Array.isArray(apiCourses) && apiCourses.length > 0) {
            setCourses(
              apiCourses.map((c) => ({
                id: c.id,
                title: c.title,
                level: c.level,
                model: c.access_tier === "free" ? "Acceso Libre (Gratuito)" : "Venta Directa + Sub",
                sales: c.sales,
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
    triggerToast(
      `¡Reglas guardadas! S/ ${config.subPrice.toFixed(2)} PEN ($${config.subPriceUsd.toFixed(2)} USD en PayPal) • Trial ${config.trialDays}d`
    );
  };

  const handleSaveAdmobPolicy = async () => {
    const { error } = await updateSettingApi(
      "monetization_admob_config",
      JSON.stringify(admob)
    );
    if (error) {
      triggerToast(`Error al guardar AdMob: ${error}`);
      return;
    }
    triggerToast(
      `¡Reglas de AdMob actualizadas! Intersticial: cada ${admob.interstitialFreq} juegos • Banners: ${
        admob.bannersEnabled ? "ON" : "OFF"
      } • Rewarded: ${admob.rewardedEnabled ? "ON" : "OFF"}`
    );
  };

  const handleSimulateAd = () => {
    triggerToast("Simulador: Disparando anuncio intersticial AdMob en vista móvil de prueba...");
  };

  const handleSaveCoursePrice = (courseId: string, newPrice: number) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, price: newPrice } : c))
    );
    const teacherCut = (newPrice * (config.teacherSplit / 100)).toFixed(2);
    triggerToast(
      `¡Precio actualizado! Precio: $${newPrice.toFixed(2)} USD (Recibes ${config.teacherSplit}%: $${teacherCut} USD)`
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Toast flotante */}
      <ToastNotification message={toastMessage} variant="purple" />

      <MonetizationHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onDeployRules={handleDeployRules}
      />

      {/* SUB-TAB 1: PLANES & PAYWALLS */}
      {activeTab === "plans" && (
        <PlansTab
          config={config}
          setConfig={setConfig}
          selectedGateway={selectedGateway}
          setSelectedGateway={setSelectedGateway}
          onDeployRules={handleDeployRules}
        />
      )}

      {/* SUB-TAB 2: PUBLICIDAD DINÁMICA ADMOB */}
      {activeTab === "admob" && (
        <AdmobTab
          admob={admob}
          setAdmob={setAdmob}
          onSavePolicy={handleSaveAdmobPolicy}
          onSimulateAd={handleSimulateAd}
          onToast={triggerToast}
        />
      )}

      {/* SUB-TAB 3: MIS GANANCIAS & PAGOS */}
      {activeTab === "teacher" && (
        <EarningsTab
          config={config}
          courses={courses}
          paymentsSummary={paymentsSummary}
          onSelectCourse={setSelectedCourseForModal}
        />
      )}

      {/* Modal de Precios de Curso */}
      <CoursePricingModal
        course={selectedCourseForModal}
        teacherSplitPct={config.teacherSplit}
        isOpen={selectedCourseForModal !== null}
        onClose={() => setSelectedCourseForModal(null)}
        onSave={handleSaveCoursePrice}
      />
    </div>
  );
}
