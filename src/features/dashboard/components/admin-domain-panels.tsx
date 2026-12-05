"use client";

import Link from "next/link";
import { BookOpen, Users, type LucideIcon } from "lucide-react";
import type { DashboardCatalogStats, DashboardUserStats } from "@/services/api/dashboard";

interface AdminDomainPanelsProps {
  users?: DashboardUserStats;
  catalog?: DashboardCatalogStats;
  studentBase: number;
  readOnly?: boolean;
}

interface MetricRowProps {
  label: string;
  detail: string;
  value: number;
  valueClass?: string;
}

interface StatusBarProps {
  published: number;
  inReview: number;
  drafts: number;
  total: number;
}

interface DomainPanelCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconBoxClass: string;
  linkHref?: string;
  linkLabel?: string;
  linkClass: string;
  rows: MetricRowProps[];
  statusBar: StatusBarProps;
}

function MetricRow({
  label,
  detail,
  value,
  valueClass = "text-foreground",
}: MetricRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-slate-muted">{detail}</p>
      </div>
      <strong className={`text-xl font-black font-mono tabular-nums shrink-0 ${valueClass}`}>
        {value.toLocaleString()}
      </strong>
    </div>
  );
}

function StatusBar({ published, inReview, drafts, total }: StatusBarProps) {
  const denom = Math.max(total, 1);
  return (
    <div className="space-y-2 pt-1">
      <div className="h-2 rounded-full bg-canvas overflow-hidden flex">
        <div
          className="bg-emerald-brand transition-all"
          style={{ width: `${Math.round((published / denom) * 100)}%` }}
        />
        <div
          className="bg-amber-400 transition-all"
          style={{ width: `${Math.round((inReview / denom) * 100)}%` }}
        />
        <div
          className="bg-slate-500 transition-all"
          style={{ width: `${Math.round((drafts / denom) * 100)}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs font-mono text-slate-muted">
        <span className="text-emerald-brand">{published} publicados</span>
        {inReview > 0 && <span className="text-amber-400">{inReview} en revisión</span>}
        <span>{drafts} borradores</span>
      </div>
    </div>
  );
}

function DomainPanelCard({
  title,
  subtitle,
  icon: Icon,
  iconBoxClass,
  linkHref,
  linkLabel,
  linkClass,
  rows,
  statusBar,
}: DomainPanelCardProps) {
  return (
    <section className="p-6 rounded-2xl bg-card border border-border-default space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${iconBoxClass}`}>
            <Icon size={16} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">{title}</h2>
            <p className="text-xs text-slate-muted">{subtitle}</p>
          </div>
        </div>
        {linkHref && linkLabel && (
          <Link href={linkHref} className={`text-xs font-semibold transition-colors ${linkClass}`}>
            {linkLabel}
          </Link>
        )}
      </div>

      <div className="rounded-xl bg-canvas border border-border-default divide-y divide-border-default/70">
        {rows.map((row) => (
          <MetricRow key={row.label} {...row} />
        ))}
      </div>

      <StatusBar {...statusBar} />
    </section>
  );
}

/** Paneles independientes para métricas de Plataforma WordTap y Ecosistema Docentes. */
export function AdminDomainPanels({
  users,
  catalog,
  studentBase,
  readOnly = false,
}: AdminDomainPanelsProps) {
  const platformTotal = catalog?.platform_courses ?? 0;
  const platformPub = catalog?.platform_published ?? 0;
  const platformDrafts = catalog?.platform_drafts ?? 0;

  const teacherTotal = catalog?.teacher_courses ?? 0;
  const teacherPub = catalog?.teacher_published ?? 0;
  const teacherRev = catalog?.teacher_in_review ?? 0;
  const teacherDrafts = catalog?.teacher_drafts ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DomainPanelCard
        title="Plataforma WordTap"
        subtitle="Catálogo oficial y planes de la app"
        icon={BookOpen}
        iconBoxClass="bg-purple-500/10 border-purple-500/20 text-purple-400"
        linkHref={readOnly ? undefined : "/admin/courses"}
        linkLabel={readOnly ? undefined : "Ver catálogo"}
        linkClass="text-purple-400 hover:text-purple-300"
        rows={[
          {
            label: "Alumnos Free",
            detail: `${Math.round(((users?.free_students ?? 0) / studentBase) * 100)}% del alumnado`,
            value: users?.free_students ?? 0,
          },
          {
            label: "Suscripciones Pro",
            detail: "Plan mensual activo",
            value: users?.subscription_students ?? 0,
            valueClass: "text-blue-400",
          },
          {
            label: "Cursos Oficiales",
            detail: "Catálogo de la app",
            value: platformTotal,
          },
          {
            label: "Vault Oficial",
            detail: "Ítems base de plataforma",
            value: catalog?.platform_vault_items ?? 0,
            valueClass: "text-purple-400",
          },
        ]}
        statusBar={{
          published: platformPub,
          inReview: 0,
          drafts: platformDrafts,
          total: platformTotal,
        }}
      />

      <DomainPanelCard
        title="Ecosistema Docentes"
        subtitle="Autores, aulas y ventas por curso"
        icon={Users}
        iconBoxClass="bg-emerald-brand/10 border-emerald-brand/20 text-emerald-brand"
        linkHref={readOnly ? undefined : "/admin/monetization?tab=revenue"}
        linkLabel={readOnly ? undefined : "Ver finanzas"}
        linkClass="text-emerald-brand hover:text-mint-brand"
        rows={[
          {
            label: "Alumnos por Curso",
            detail: "Compra individual directa",
            value: users?.course_students ?? 0,
            valueClass: "text-emerald-brand",
          },
          {
            label: "Docentes Activos",
            detail: `${catalog?.pending_teacher_apps ?? 0} solicitudes pendientes`,
            value: users?.instructors ?? 0,
            valueClass: "text-amber-400",
          },
          {
            label: "Cursos Docentes",
            detail: "Catálogo de autores",
            value: teacherTotal,
          },
          {
            label: "Aulas y Recursos",
            detail: `${catalog?.total_games ?? 0} juegos · ${catalog?.teacher_vault_items ?? 0} ítems Vault`,
            value: catalog?.total_classrooms ?? 0,
          },
        ]}
        statusBar={{
          published: teacherPub,
          inReview: teacherRev,
          drafts: teacherDrafts,
          total: teacherTotal,
        }}
      />
    </div>
  );
}
