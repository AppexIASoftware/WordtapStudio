import type { OverviewCourseRow } from "@/services/api/monetization";
import {
  AdminBillingPaymentRow,
  AdminBillingPaymentsSummary,
  TeacherCoursePricing,
} from "../types";

export interface GroupedUserPayment {
  row: AdminBillingPaymentRow;
  effectiveStatus: string;
  isTrial: boolean;
  attempts: number;
}

export interface GroupedTeacherSummary {
  teacherId: string;
  teacherName: string;
  courseCount: number;
  totalSales: number;
  grossPenCents: number;
  teacherNetPenCents: number;
  pendingPenCents: number;
  settledPenCents: number;
  platformPenCents: number;
}

const STATUS_PRIORITY: Record<string, number> = {
  active: 5,
  trialing: 4,
  approved: 3,
  pending: 2,
  failed: 1,
  cancelled: 0,
  refunded: 0,
};

export const STATUS_META: Record<string, { label: string; badgeClass: string }> = {
  active: {
    label: "ACTIVA",
    badgeClass: "bg-emerald-brand/15 text-emerald-brand border border-emerald-brand/30",
  },
  trialing: {
    label: "PRUEBA GRATIS",
    badgeClass: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  },
  approved: {
    label: "PAGADA",
    badgeClass: "bg-emerald-brand/15 text-emerald-brand border border-emerald-brand/30",
  },
  pending: {
    label: "PENDIENTE",
    badgeClass: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  },
  failed: {
    label: "FALLIDA",
    badgeClass: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
  },
  cancelled: {
    label: "CANCELADA",
    badgeClass: "bg-slate-700/40 text-slate-300 border border-border-default",
  },
  refunded: {
    label: "REEMBOLSADA",
    badgeClass: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
  },
};

export function formatPen(cents: number): string {
  return `S/ ${(cents / 100).toFixed(2)} PEN`;
}

export function getCourseAccessModelLabel(accessTier: string): string {
  if (accessTier === "free") return "Acceso Libre (Gratuito)";
  if (accessTier === "subscription") return "Suscripción WordTap Pro";
  return "Venta Directa + Sub";
}

export function mapOverviewCourses(apiCourses: OverviewCourseRow[]): TeacherCoursePricing[] {
  return apiCourses.map((c) => ({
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
    pendingTeacherRevenueCents: c.pending_teacher_revenue_cents ?? 0,
    settledTeacherRevenueCents: c.settled_teacher_revenue_cents ?? 0,
    price: Number((c.price_cents / 100).toFixed(2)),
  }));
}

export function resolveSummarySplitCents(
  paymentsSummary: AdminBillingPaymentsSummary | null | undefined,
  fallbackSplitPct: number
): {
  grossCents: number;
  teacherCents: number;
  pendingTeacherCents: number;
  settledTeacherCents: number;
  platformCents: number;
} {
  const grossCents = paymentsSummary?.total_approved_pen_cents ?? 0;
  const teacherCents =
    paymentsSummary?.total_approved_teacher_pen_cents &&
    paymentsSummary.total_approved_teacher_pen_cents > 0
      ? paymentsSummary.total_approved_teacher_pen_cents
      : Math.round((grossCents * fallbackSplitPct) / 100);
  const settledTeacherCents = paymentsSummary?.total_settled_teacher_pen_cents ?? 0;
  const pendingTeacherCents =
    paymentsSummary?.total_pending_teacher_pen_cents !== undefined
      ? paymentsSummary.total_pending_teacher_pen_cents
      : Math.max(0, teacherCents - settledTeacherCents);
  const platformCents =
    paymentsSummary?.total_approved_platform_pen_cents &&
    paymentsSummary.total_approved_platform_pen_cents > 0
      ? paymentsSummary.total_approved_platform_pen_cents
      : grossCents - teacherCents;
  return {
    grossCents,
    teacherCents,
    pendingTeacherCents,
    settledTeacherCents,
    platformCents,
  };
}

export function resolveEffectiveStatus(row: AdminBillingPaymentRow): {
  effectiveStatus: string;
  isTrial: boolean;
} {
  const subStatus = (row.subscription_status || "").toLowerCase();
  if (subStatus === "trialing") {
    return { effectiveStatus: "trialing", isTrial: true };
  }
  if (subStatus === "active" && row.status === "approved") {
    return { effectiveStatus: "active", isTrial: false };
  }
  if (subStatus === "cancelled") {
    return { effectiveStatus: "cancelled", isTrial: false };
  }
  return { effectiveStatus: row.status, isTrial: false };
}

export function resolveOrderSplitCents(
  row: AdminBillingPaymentRow,
  fallbackSplitPct: number
): { splitPct: number; teacherCents: number; platformCents: number } {
  if (row.teacher_split_pct && row.teacher_split_pct > 0) {
    return {
      splitPct: row.teacher_split_pct,
      teacherCents: row.teacher_amount_cents ?? 0,
      platformCents: row.platform_amount_cents ?? 0,
    };
  }
  const teacherCents = Math.round((row.amount_cents * fallbackSplitPct) / 100);
  return {
    splitPct: fallbackSplitPct,
    teacherCents,
    platformCents: row.amount_cents - teacherCents,
  };
}

export function groupPaymentsByKey(
  rows: AdminBillingPaymentRow[],
  keyFn: (r: AdminBillingPaymentRow) => string
): GroupedUserPayment[] {
  const map = new Map<string, GroupedUserPayment>();
  for (const row of rows) {
    const key = keyFn(row);
    const { effectiveStatus, isTrial } = resolveEffectiveStatus(row);
    const rank = STATUS_PRIORITY[effectiveStatus] ?? 0;
    const rowAttempts = Math.max(1, row.attempts ?? 1);
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { row, effectiveStatus, isTrial, attempts: rowAttempts });
      continue;
    }
    existing.attempts += rowAttempts;
    const existingRank = STATUS_PRIORITY[existing.effectiveStatus] ?? 0;
    if (rank > existingRank) {
      existing.row = row;
      existing.effectiveStatus = effectiveStatus;
      existing.isTrial = isTrial;
    }
  }
  return Array.from(map.values());
}

export function groupCoursesByTeacher(
  courses: TeacherCoursePricing[],
  teacherSplitPct: number
): GroupedTeacherSummary[] {
  const map = new Map<string, GroupedTeacherSummary>();
  for (const c of courses) {
    const id = c.authorId || c.authorName || "unknown";
    const gross = c.revenueCents ?? 0;
    const teacherNet =
      c.teacherRevenueCents > 0
        ? c.teacherRevenueCents
        : Math.round((gross * teacherSplitPct) / 100);
    const settledNet = c.settledTeacherRevenueCents ?? 0;
    const pendingNet =
      c.pendingTeacherRevenueCents !== undefined
        ? c.pendingTeacherRevenueCents
        : Math.max(0, teacherNet - settledNet);
    const platformNet =
      c.platformRevenueCents > 0 ? c.platformRevenueCents : gross - teacherNet;
    const existing = map.get(id);
    if (!existing) {
      map.set(id, {
        teacherId: c.authorId,
        teacherName: c.authorName || "Docente",
        courseCount: 1,
        totalSales: c.sales,
        grossPenCents: gross,
        teacherNetPenCents: teacherNet,
        pendingPenCents: pendingNet,
        settledPenCents: settledNet,
        platformPenCents: platformNet,
      });
      continue;
    }
    existing.courseCount += 1;
    existing.totalSales += c.sales;
    existing.grossPenCents += gross;
    existing.teacherNetPenCents += teacherNet;
    existing.pendingPenCents += pendingNet;
    existing.settledPenCents += settledNet;
    existing.platformPenCents += platformNet;
  }
  return Array.from(map.values()).sort(
    (a, b) => b.grossPenCents - a.grossPenCents || b.courseCount - a.courseCount
  );
}
