"use client";

import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  CheckCircle2,
  Layers,
  Boxes,
  Gamepad2,
  CreditCard,
  Shield,
  Activity,
  Bell,
  GraduationCap,
  Bot,
  ScrollText,
} from "lucide-react";
import { getAdminCourseReviewsApi } from "@/services/api";
import { NavItem } from "./nav-item";

interface AdminNavProps {
  collapsed?: boolean;
}

export function AdminNav({ collapsed = false }: AdminNavProps) {
  const { data: reviewsCount = 0 } = useQuery({
    queryKey: ["admin", "nav", "reviews-count"],
    queryFn: async () => {
      const res = await getAdminCourseReviewsApi();
      return res.data?.length ?? 0;
    },
    staleTime: 60_000,
  });

  return (
    <div className="space-y-4">
      {/* 1. SUPERVISIÓN */}
      <div>
        {!collapsed && (
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-purple-400 font-mono mb-1.5">
            Supervisión
          </p>
        )}
        <nav className="space-y-0.5">
          <NavItem
            href="/admin/dashboard"
            label="Dashboard"
            icon={LayoutDashboard}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/approvals"
            label="Aprobaciones"
            icon={CheckCircle2}
            badge={reviewsCount > 0 ? String(reviewsCount) : undefined}
            badgeColor="amber"
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/courses"
            label="Creador de Cursos"
            icon={Layers}
            collapsed={collapsed}
            roleTheme="admin"
          />
        </nav>
      </div>

      {/* 2. CONTENIDO & JUEGOS */}
      <div>
        {!collapsed && (
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-subtle mb-1.5 font-mono">
            Contenido & Juegos
          </p>
        )}
        <nav className="space-y-0.5">
          <NavItem
            href="/admin/vault"
            label="Content Vault"
            icon={Boxes}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/games"
            label="Minijuegos"
            icon={Gamepad2}
            collapsed={collapsed}
            roleTheme="admin"
          />
        </nav>
      </div>

      {/* 3. GOBERNANZA */}
      <div>
        {!collapsed && (
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-subtle mb-1.5 font-mono">
            Gobernanza
          </p>
        )}
        <nav className="space-y-0.5">
          <NavItem
            href="/admin/monetization"
            label="Monetización"
            icon={CreditCard}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/tutor"
            label="Tutor IA"
            icon={Bot}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/legal"
            label="Legal"
            icon={ScrollText}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/notifications"
            label="Notificaciones"
            icon={Bell}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/roles"
            label="Roles & Permisos"
            icon={Shield}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/students"
            label="Alumnos"
            icon={GraduationCap}
            collapsed={collapsed}
            roleTheme="admin"
          />
          <NavItem
            href="/admin/audit"
            label="Auditoría"
            icon={Activity}
            collapsed={collapsed}
            roleTheme="admin"
          />
        </nav>
      </div>
    </div>
  );
}
