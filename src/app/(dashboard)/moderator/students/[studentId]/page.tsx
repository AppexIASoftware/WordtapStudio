"use client";

import { use } from "react";
import { ShieldOff } from "lucide-react";
import { RBAC_PERMISSION, useMyPermissions } from "@/hooks/use-my-permissions";
import { StudentFullView } from "@/features/admin-students/views/student-full-view";

export default function ModeratorStudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = use(params);
  const { isLoading, hasPermission } = useMyPermissions();
  const canView = hasPermission(RBAC_PERMISSION.STUDENTS_VIEW_DIRECTORY);
  const canManage = hasPermission(RBAC_PERMISSION.STUDENTS_MANAGE_STATUS);

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-5 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-card border border-border-default" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-card border border-border-default"
            />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-card border border-border-default" />
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="p-6 md:p-8 max-w-3xl mx-auto">
        <div className="p-8 rounded-2xl bg-card border border-border-default text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
            <ShieldOff className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-white">
            Acceso al detalle de alumnos deshabilitado
          </h1>
          <p className="text-xs text-slate-muted max-w-md mx-auto">
            Tu rol no tiene habilitado este módulo actualmente.
          </p>
        </div>
      </div>
    );
  }

  return (
    <StudentFullView
      studentId={studentId}
      basePath="/moderator/students"
      canManageStatus={canManage}
      canSendReinforce={canManage}
    />
  );
}
