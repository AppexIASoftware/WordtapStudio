"use client";

import { useState } from "react";
import { Search, AlertCircle } from "lucide-react";
import { ToastNotification } from "@/components/ui/toast-notification";
import { ContentReportsTable, type ContentReportItem } from "@/features/admin-audit/components/content-reports-table";
import { AuditPagination } from "@/features/admin-audit/components/audit-pagination";
import { AuditTableSkeleton } from "@/features/admin-audit/components/audit-skeleton";
import {
  ReportTriageModal,
  type ReportTriageAction,
} from "@/features/admin-audit/components/report-triage-modal";
import {
  REPORT_STATUS_FILTER,
  useTeacherContentReports,
} from "@/features/admin-audit/hooks/use-teacher-content-reports";

/** Bandeja del docente: reutiliza la tabla, el modal de triaje y la paginación de la cola de reportes. */
export function TeacherReportsView() {
  const [triageTarget, setTriageTarget] = useState<{
    report: ContentReportItem;
    action: ReportTriageAction;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    pageSize,
    reports,
    total,
    counts,
    pendingCount,
    isLoading,
    error,
    decideReport,
  } = useTeacherContentReports();

  const handleConfirmTriage = async (reportId: string, action: ReportTriageAction) => {
    const res = await decideReport(reportId, action);
    if (res.ok) {
      setTriageTarget(null);
      triggerToast(
        action === "resolved" ? "Reporte marcado como Resuelto" : "Reporte descartado correctamente",
      );
    }
    return res;
  };

  const filterPills = [
    { id: REPORT_STATUS_FILTER.ALL, label: "Todos", count: counts.all },
    { id: REPORT_STATUS_FILTER.OPEN, label: "Abiertos", count: counts.open },
    { id: REPORT_STATUS_FILTER.REVIEWING, label: "En Revisión", count: counts.reviewing },
    { id: REPORT_STATUS_FILTER.RESOLVED, label: "Resueltos", count: counts.resolved },
  ] as const;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-200">
      <ToastNotification message={toastMessage} variant="emerald" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Reportes</h1>
          <p className="text-sm text-slate-muted mt-1">
            Incidencias enviadas por tus alumnos sobre tus lecciones, juegos y aulas.
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-card border border-border-default text-xs font-mono text-slate-light self-start sm:self-auto">
          Pendientes: <strong className="text-amber-brand">{pendingCount}</strong>
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-card border border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {filterPills.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer ${
                statusFilter === f.id
                  ? "bg-canvas text-emerald-brand font-bold border border-emerald-brand/40 shadow-sm"
                  : "bg-card border border-border-default text-slate-muted hover:text-white"
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-subtle" />
          <input
            type="text"
            placeholder="Buscar por alumno, lección o motivo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-canvas rounded-xl border border-border-default text-xs text-white placeholder-slate-500 focus:border-emerald-brand outline-none"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <AuditTableSkeleton />
      ) : (
        <>
          <ContentReportsTable
            courseBasePath="/teacher/builder"
            reports={reports}
            onRequestTriage={(report, action) => setTriageTarget({ report, action })}
          />

          <AuditPagination page={page} total={total} pageSize={pageSize} onPageChange={setPage} />
        </>
      )}

      <ReportTriageModal
        report={triageTarget?.report ?? null}
        action={triageTarget?.action ?? null}
        onClose={() => setTriageTarget(null)}
        onConfirm={handleConfirmTriage}
      />
    </div>
  );
}
