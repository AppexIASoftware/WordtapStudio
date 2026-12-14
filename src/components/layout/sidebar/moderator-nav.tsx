"use client";

import { useQuery } from "@tanstack/react-query";
import {
  GitPullRequest,
  LayoutDashboard,
  Boxes,
  Gamepad2,
  Layers,
  AlertTriangle,
  GraduationCap,
  Bell,
} from "lucide-react";
import {
  getAdminContentReportsApi,
  getAdminCourseReviewsApi,
} from "@/services/api";
import { RBAC_PERMISSION, useMyPermissions } from "@/hooks/use-my-permissions";
import { NavItem } from "./nav-item";

interface ModeratorNavProps {
  collapsed?: boolean;
}

export function ModeratorNav({ collapsed = false }: ModeratorNavProps) {
  const { hasPermission, isLoading: isPermissionsLoading } = useMyPermissions();
  const canViewStudents = hasPermission(RBAC_PERMISSION.STUDENTS_VIEW_DIRECTORY);
  const canSendNotifications =
    hasPermission(RBAC_PERMISSION.NOTIFICATIONS_GLOBAL_ANNOUNCEMENTS) ||
    hasPermission(RBAC_PERMISSION.NOTIFICATIONS_CLASSROOM_BROADCAST);
  const canCreateGames = hasPermission(RBAC_PERMISSION.GAMES_TUNE_LEVELS);
  const { data: reviewsCount = 0 } = useQuery({
    queryKey: ["moderator", "nav", "reviews-count"],
    queryFn: async () => {
      const res = await getAdminCourseReviewsApi();
      return res.data?.length ?? 0;
    },
    staleTime: 60_000,
  });

  const { data: openReportsCount = 0 } = useQuery({
    queryKey: ["moderator", "nav", "reports-count"],
    queryFn: async () => {
      const res = await getAdminContentReportsApi({ status: "open", limit: 1, offset: 0 });
      return res.data?.total ?? 0;
    },
    staleTime: 60_000,
  });

  return (
    <div className="space-y-4">
      <div>
        {!collapsed && (
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-blue-400 font-mono mb-1.5">
            Auditoría & Calidad
          </p>
        )}
        <nav className="space-y-0.5">
          <NavItem
            href="/moderator"
            label="Métricas de Calidad"
            icon={LayoutDashboard}
            collapsed={collapsed}
            roleTheme="moderator"
          />
          <NavItem
            href="/moderator/approvals"
            label="Cola de Revisiones"
            icon={GitPullRequest}
            badge={reviewsCount > 0 ? String(reviewsCount) : undefined}
            badgeColor="amber"
            collapsed={collapsed}
            roleTheme="moderator"
          />
          <NavItem
            href="/moderator/reports"
            label="Reportes"
            icon={AlertTriangle}
            badge={openReportsCount > 0 ? String(openReportsCount) : undefined}
            badgeColor="amber"
            collapsed={collapsed}
            roleTheme="moderator"
          />
        </nav>
      </div>

      <div>
        {!collapsed && (
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-subtle mb-1.5 font-mono">
            Contenido & Cursos
          </p>
        )}
        <nav className="space-y-0.5">
          <NavItem
            href="/moderator/courses"
            label="Supervisión de Cursos"
            icon={Layers}
            collapsed={collapsed}
            roleTheme="moderator"
          />
          <NavItem
            href="/moderator/vault"
            label="Content Vault"
            icon={Boxes}
            collapsed={collapsed}
            roleTheme="moderator"
          />
          {isPermissionsLoading ? (
            <>
              {[0, 1, 2].map((skeletonIndex) => (
                <div
                  key={skeletonIndex}
                  className="h-9 rounded-lg bg-white/5 animate-pulse"
                  aria-hidden="true"
                />
              ))}
            </>
          ) : (
            <>
              {canCreateGames && (
                <NavItem
                  href="/moderator/games"
                  label="Minijuegos"
                  icon={Gamepad2}
                  collapsed={collapsed}
                  roleTheme="moderator"
                />
              )}
              {canViewStudents && (
                <NavItem
                  href="/moderator/students"
                  label="Alumnos"
                  icon={GraduationCap}
                  collapsed={collapsed}
                  roleTheme="moderator"
                />
              )}
              {canSendNotifications && (
                <NavItem
                  href="/moderator/notifications"
                  label="Notificaciones"
                  icon={Bell}
                  collapsed={collapsed}
                  roleTheme="moderator"
                />
              )}
            </>
          )}
        </nav>
      </div>
    </div>
  );
}
