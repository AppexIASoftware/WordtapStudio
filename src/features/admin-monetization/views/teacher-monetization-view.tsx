"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, CreditCard, DollarSign, RefreshCw } from "lucide-react";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import {
  getMonetizationOverviewApi,
  getMonetizationPaymentsApi,
  MonetizationOverviewResponse,
} from "@/services/api/monetization";
import { AdminBillingPaymentsSummary } from "../types";
import {
  formatPen,
  groupPaymentsByKey,
  resolveSummarySplitCents,
} from "../utils/payments-helpers";
import { CoursePurchasesTable, type PayoutFilter } from "../components/course-purchases-table";
import { TeacherPublishedCoursesTable } from "../components/teacher-published-courses-table";

type FetchMonetizationResult = {
  overview: MonetizationOverviewResponse | null;
  payments: AdminBillingPaymentsSummary | null;
  error: string | null;
};

async function fetchTeacherMonetization(): Promise<FetchMonetizationResult> {
  const [overviewRes, paymentsRes] = await Promise.all([
    getMonetizationOverviewApi(),
    getMonetizationPaymentsApi(50),
  ]);
  if (overviewRes.error || !overviewRes.data) {
    return {
      overview: null,
      payments: null,
      error: overviewRes.error || "No se pudo cargar tu resumen de monetización.",
    };
  }
  if (paymentsRes.error) {
    return { overview: null, payments: null, error: paymentsRes.error };
  }
  return { overview: overviewRes.data, payments: paymentsRes.data, error: null };
}

function TeacherMonetizationSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-64 rounded-xl bg-card border border-border-default" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-card border border-border-default" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="h-28 rounded-2xl bg-card border border-border-default" />
        <div className="h-28 rounded-2xl bg-card border border-border-default" />
        <div className="h-28 rounded-2xl bg-card border border-border-default" />
      </div>
      <div className="h-56 rounded-2xl bg-card border border-border-default" />
      <div className="h-64 rounded-2xl bg-card border border-border-default" />
    </div>
  );
}

/** Vista de solo lectura para que el docente consulte las compras de sus cursos y el estado de sus liquidaciones. */
export function TeacherMonetizationView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab: "purchases" | "courses" =
    searchParams?.get("tab") === "courses" ? "courses" : "purchases";
  const rawPayout = searchParams?.get("payout");
  const payoutFilter: PayoutFilter =
    rawPayout === "pending" || rawPayout === "settled" ? rawPayout : "all";
  const [overview, setOverview] = useState<MonetizationOverviewResponse | null>(null);
  const [payments, setPayments] = useState<AdminBillingPaymentsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const buildMonetizationUrl = (tab: "purchases" | "courses", payout: PayoutFilter = payoutFilter) =>
    tab === "purchases" && payout !== "all"
      ? `/teacher/monetization?tab=purchases&payout=${payout}`
      : `/teacher/monetization?tab=${tab}`;

  const handleTabChange = (nextTab: "purchases" | "courses") => {
    router.replace(buildMonetizationUrl(nextTab), { scroll: false });
  };

  const handlePayoutFilterChange = (nextPayout: PayoutFilter) => {
    router.replace(buildMonetizationUrl("purchases", nextPayout), { scroll: false });
  };
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyResult = useCallback((res: FetchMonetizationResult) => {
    setError(res.error);
    if (!res.error) {
      setOverview(res.overview);
      setPayments(res.payments);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      applyResult(await fetchTeacherMonetization());
    },
    [applyResult]
  );

  useEffect(() => {
    let mounted = true;
    void fetchTeacherMonetization().then((res) => {
      if (mounted) applyResult(res);
    });
    return () => {
      mounted = false;
    };
  }, [applyResult]);

  if (loading) return <TeacherMonetizationSkeleton />;

  if (error || !overview) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <div className="p-6 rounded-2xl bg-card border border-rose-500/30 text-sm text-rose-500 space-y-3">
          <p>{error || "No se encontró información de monetización."}</p>
          <button
            type="button"
            onClick={() => void loadData(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-brand/10 text-emerald-700 dark:text-emerald-brand font-semibold text-xs cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Reintentar</span>
          </button>
        </div>
      </div>
    );
  }

  const splitPct = overview.plans_config?.teacherSplit ?? 70;
  const platformPct = 100 - splitPct;
  const { grossCents, pendingTeacherCents, settledTeacherCents, platformCents } =
    resolveSummarySplitCents(payments, splitPct);

  const publishedCourses = overview.courses.filter(
    (c) => !c.status || c.status === "published"
  );

  const courseOrders = groupPaymentsByKey(
    (payments?.payments ?? []).filter(
      (p) => p.provider.toLowerCase() === "paypal" && p.product_type === "one_time_course"
    ),
    (p) => `${p.user_id}::${p.product_title}`
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <CreditCard size={20} className="text-emerald-brand" />
            <h1 className="text-2xl font-bold text-foreground">
              Monetización &amp; Compras
            </h1>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-brand/10 text-[#047857] dark:text-emerald-300 border border-emerald-brand/30">
              Reparto {splitPct}/{platformPct}
            </span>
          </div>
          <p className="text-xs text-slate-muted">
            Compras directas de tus cursos vía PayPal, ingresos netos y estado de liquidaciones en S/ PEN.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => void loadData(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-card border border-border-default text-xs font-semibold text-foreground hover:bg-card-hover transition-colors cursor-pointer self-start sm:self-auto disabled:opacity-60"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* 3 KPIs financieros del docente */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Total Recaudado (Bruto)
          </span>
          <h3 className="text-2xl font-black text-foreground font-mono">
            {formatPen(grossCents)}
          </h3>
          <p className="text-xs text-slate-400">
            {publishedCourses.length}{" "}
            {publishedCourses.length === 1 ? "curso publicado" : "cursos publicados"}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Pendiente por Liquidar ({splitPct}%)
          </span>
          <h3 className="text-2xl font-black text-emerald-brand font-mono">
            {formatPen(pendingTeacherCents)}
          </h3>
          <p className="text-xs text-slate-400">
            Liquidado: {formatPen(settledTeacherCents)}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border-default space-y-1.5 shadow-card-soft">
          <span className="text-[10px] font-mono text-slate-subtle uppercase">
            Retención WordTap ({platformPct}%)
          </span>
          <h3 className="text-2xl font-black text-amber-brand font-mono">
            {formatPen(platformCents)}
          </h3>
          <p className="text-xs text-slate-400">Operación y pasarela PayPal</p>
        </div>
      </div>

      {/* Pestañas: Compras de Estudiantes vs Mis Cursos */}
      <div className="inline-flex items-center gap-1 p-1 bg-card rounded-xl border border-border-default text-xs font-mono">
        <button
          type="button"
          onClick={() => handleTabChange("purchases")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab === "purchases"
              ? "bg-canvas text-emerald-brand font-bold border border-border-default shadow-sm"
              : "text-slate-muted hover:text-foreground"
          }`}
        >
          <DollarSign size={14} />
          <span>Historial de Compras ({courseOrders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => handleTabChange("courses")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
            activeTab === "courses"
              ? "bg-canvas text-emerald-brand font-bold border border-border-default shadow-sm"
              : "text-slate-muted hover:text-foreground"
          }`}
        >
          <BookOpen size={14} />
          <span>Mis Cursos ({publishedCourses.length})</span>
        </button>
      </div>

      {activeTab === "purchases" ? (
        <div className="p-6 rounded-2xl bg-card border border-border-default shadow-card-soft space-y-4">
          <div className="flex items-center gap-2">
            <DollarSign size={16} className="text-amber-brand" />
            <h2 className="text-sm font-bold text-foreground">
              Historial de Compras Directas
            </h2>
            <InfoTooltip
              title="Compras de Estudiantes"
              description="Órdenes directas vía PayPal en tus cursos. Muestra el monto total, tu ganancia neta, la retención de WordTap y el estado de liquidación."
            />
          </div>

          <CoursePurchasesTable
            orders={courseOrders}
            fallbackSplitPct={splitPct}
            emptyMessage="Aún no registras compras directas vía PayPal en tus cursos."
            payoutFilter={payoutFilter}
            onPayoutFilterChange={handlePayoutFilterChange}
            getStudentHref={(row) =>
              row.user_id
                ? `/teacher/students/${encodeURIComponent(row.user_id)}?from=${encodeURIComponent(
                    buildMonetizationUrl("purchases")
                  )}`
                : null
            }
            getCourseHref={(row) => {
              const resolvedId =
                row.course_id ||
                publishedCourses.find((c) => c.title === row.product_title)?.id;
              return resolvedId
                ? `/teacher/builder?courseId=${encodeURIComponent(resolvedId)}&from=${encodeURIComponent(
                    buildMonetizationUrl("purchases")
                  )}`
                : null;
            }}
          />
        </div>
      ) : (
        <TeacherPublishedCoursesTable
          courses={publishedCourses}
          splitPct={splitPct}
          returnUrl={buildMonetizationUrl("courses")}
        />
      )}
    </div>
  );
}
