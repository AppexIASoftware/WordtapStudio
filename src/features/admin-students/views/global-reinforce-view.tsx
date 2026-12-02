"use client";

import { useCallback } from "react";
import {
  bulkReinforceAdminStudentsApi,
  getAdminGlobalStumblesApi,
} from "@/services/api/admin-diagnostics";
import { BulkReinforceWorkspace } from "@/features/reinforcement/components/bulk-reinforce-workspace";

interface GlobalReinforceViewProps {
  backHref: string;
  initialCourseId?: string;
  initialLevel?: string;
  initialMinFail?: number;
}

/** Platform-wide filtered SM-2 reinforcement workspace shared by Admin and Moderator. */
export function GlobalReinforceView({
  backHref,
  initialCourseId = "",
  initialLevel = "",
  initialMinFail,
}: GlobalReinforceViewProps) {
  const loadData = useCallback(
    async ({ courseId, level, minFail }: { courseId: string; level: string; minFail?: number }) => {
      const stumblesRes = await getAdminGlobalStumblesApi({
        courseId: courseId || undefined,
        level: level || undefined,
        minFail,
      });

      if (stumblesRes.error || !stumblesRes.data) {
        return {
          terms: [],
          courses: [],
          error: stumblesRes.error || "No se pudieron consultar los términos críticos globales.",
        };
      }

      const policy = stumblesRes.data.policy;
      const automationSummary = policy
        ? policy.auto_reminder_enabled
          ? `Automatización global activa: recordatorios automáticos con ≥ ${policy.auto_reminder_min_due} repasos pendientes cada ${policy.auto_reminder_cooldown_hours}h (umbral crítico ≥ ${policy.critical_fail_threshold}%).`
          : `Automatización global pausada (umbral crítico ≥ ${policy.critical_fail_threshold}%).`
        : null;

      return {
        terms: stumblesRes.data.terms.map((t) => ({
          itemId: t.item_id,
          itemKind: t.item_kind,
          term: t.term,
          failRate: `${t.fail_rate_percent}%`,
          desc: `${t.translation || "Sin traducción"} · ${t.total_attempts} intento(s)`,
          affectedStudents: t.affected_students,
          courseTitle: t.course_title,
        })),
        courses: stumblesRes.data.courses,
        targetCounts: stumblesRes.data.target_counts,
        threshold: stumblesRes.data.threshold,
        automationSummary,
      };
    },
    []
  );

  return (
    <BulkReinforceWorkspace
      mode="global"
      title="Plataforma Global"
      subtitle="Filtra términos críticos por curso o nivel CEFR y programa refuerzos globales segmentados."
      badge="Global SM-2"
      backHref={backHref}
      backLabel="Volver a Diagnóstico"
      initialCourseId={initialCourseId}
      initialLevel={initialLevel}
      initialMinFail={initialMinFail}
      supportsLevelFilter
      defaultTarget="struggling"
      loadData={loadData}
      onLaunch={(payload) => bulkReinforceAdminStudentsApi(payload)}
    />
  );
}
