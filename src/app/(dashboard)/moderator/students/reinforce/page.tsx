"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { RBAC_PERMISSION, useMyPermissions } from "@/hooks/use-my-permissions";
import { GlobalReinforceView } from "@/features/admin-students/views/global-reinforce-view";

function ModeratorReinforceContent() {
  const searchParams = useSearchParams();
  const { isLoading, hasPermission } = useMyPermissions();
  const canManage = hasPermission(RBAC_PERMISSION.STUDENTS_MANAGE_STATUS);

  if (isLoading) {
    return <div className="max-w-7xl mx-auto p-6 h-96 animate-pulse rounded-2xl bg-card" />;
  }

  if (!canManage) {
    return (
      <div className="p-6 md:p-8 max-w-3xl mx-auto">
        <div className="p-8 rounded-2xl bg-card border border-border-default text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
            <ShieldOff className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-white">
            Envío de refuerzo global deshabilitado
          </h1>
          <p className="text-xs text-slate-muted max-w-md mx-auto">
            Tu rol requiere el permiso de gestión de alumnos para programar refuerzos masivos.
          </p>
        </div>
      </div>
    );
  }

  const initialCourseId = searchParams.get("courseId") || "";
  const initialLevel = searchParams.get("level") || "";
  const rawMinFail = searchParams.get("minFail");
  const parsedMinFail = rawMinFail !== null ? Number(rawMinFail) : undefined;
  const initialMinFail =
    typeof parsedMinFail === "number" && Number.isFinite(parsedMinFail)
      ? parsedMinFail
      : undefined;

  return (
    <GlobalReinforceView
      backHref="/moderator/students?tab=diagnostics"
      initialCourseId={initialCourseId}
      initialLevel={initialLevel}
      initialMinFail={initialMinFail}
    />
  );
}

export default function ModeratorGlobalReinforcePage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-6 h-96 animate-pulse rounded-2xl bg-card" />}>
      <ModeratorReinforceContent />
    </Suspense>
  );
}
