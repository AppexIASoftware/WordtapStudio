"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  decideTeacherContentReportApi,
  getTeacherContentReportsApi,
} from "@/services/api/audit";
import type { ReportTriageAction } from "../components/report-triage-modal";
import { mapContentReport } from "./use-admin-audit";

export const REPORT_STATUS_FILTER = {
  ALL: "all",
  OPEN: "open",
  REVIEWING: "reviewing",
  RESOLVED: "resolved",
} as const;

export type ReportStatusFilter =
  (typeof REPORT_STATUS_FILTER)[keyof typeof REPORT_STATUS_FILTER];

const PAGE_SIZE = 10;
const QUERY_ROOT = ["teacher", "content-reports"] as const;

/**
 * Bandeja de reportes del docente: consume los endpoints scoped del servidor
 * (solo sus cursos, juegos y aulas) y maneja filtros, búsqueda, paginación y triaje.
 */
export function useTeacherContentReports() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilterState] =
    useState<ReportStatusFilter>(REPORT_STATUS_FILTER.ALL);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const reportsQuery = useQuery({
    queryKey: [...QUERY_ROOT, statusFilter, page],
    staleTime: 60_000,
    queryFn: async () => {
      const res = await getTeacherContentReportsApi({
        status: statusFilter,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });
      if (res.error) throw new Error(res.error);
      return res.data;
    },
  });

  const countsQuery = useQuery({
    queryKey: [...QUERY_ROOT, "counts"],
    staleTime: 60_000,
    queryFn: async () => {
      const fetchTotal = async (status?: string) => {
        const res = await getTeacherContentReportsApi({ status, limit: 1, offset: 0 });
        return res.data?.total ?? 0;
      };
      const [all, open, reviewing, resolved] = await Promise.all([
        fetchTotal(REPORT_STATUS_FILTER.ALL),
        fetchTotal(REPORT_STATUS_FILTER.OPEN),
        fetchTotal(REPORT_STATUS_FILTER.REVIEWING),
        fetchTotal(REPORT_STATUS_FILTER.RESOLVED),
      ]);
      return { all, open, reviewing, resolved };
    },
  });

  const reports = useMemo(() => {
    const mapped = (reportsQuery.data?.items ?? []).map(mapContentReport);
    const term = searchQuery.trim().toLowerCase();
    if (!term) return mapped;
    return mapped.filter(
      (report) =>
        report.reporter_name.toLowerCase().includes(term) ||
        report.lesson_title.toLowerCase().includes(term) ||
        report.reason.toLowerCase().includes(term),
    );
  }, [reportsQuery.data, searchQuery]);

  const counts = countsQuery.data ?? { all: 0, open: 0, reviewing: 0, resolved: 0 };

  const setStatusFilter = (next: ReportStatusFilter) => {
    setStatusFilterState(next);
    setPage(1);
  };

  const decideReport = async (
    reportId: string,
    action: ReportTriageAction,
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await decideTeacherContentReportApi(reportId, action);
    if (res.error) {
      return { ok: false, error: res.error };
    }
    await queryClient.invalidateQueries({ queryKey: QUERY_ROOT });
    return { ok: true };
  };

  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    reports,
    total: reportsQuery.data?.total ?? 0,
    counts,
    pendingCount: counts.open + counts.reviewing,
    isLoading: reportsQuery.isLoading,
    error: reportsQuery.isError ? "No se pudieron cargar los reportes." : null,
    decideReport,
  };
}
