"use client";

import { Search } from "lucide-react";
import {
  ApiAdminStudentVocabularyItem,
  VOCAB_FILTER,
  VocabFilter,
} from "@/services/api";

const FILTER_LABELS: Array<{ key: VocabFilter; label: string }> = [
  { key: VOCAB_FILTER.ALL, label: "Todas" },
  { key: VOCAB_FILTER.DUE, label: "Pendientes hoy" },
  { key: VOCAB_FILTER.DIFFICULT, label: "Con dificultad" },
  { key: VOCAB_FILTER.MASTERED, label: "Dominadas" },
];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  [VOCAB_FILTER.MASTERED]: {
    label: "Dominada",
    className: "bg-emerald-brand/10 text-emerald-brand border-emerald-brand/25",
  },
  [VOCAB_FILTER.DIFFICULT]: {
    label: "Dificultad",
    className: "bg-rose-500/10 text-rose-400 border-rose-500/25",
  },
  [VOCAB_FILTER.DUE]: {
    label: "Pendiente",
    className: "bg-amber-500/10 text-amber-400 border-amber-500/25",
  },
  learning: {
    label: "En curso",
    className: "bg-blue-500/10 text-blue-400 border-blue-500/25",
  },
};

function getFailRateClass(percent: number): string {
  if (percent === 0) return "text-emerald-brand";
  if (percent < 40) return "text-amber-400";
  return "text-rose-400";
}

function getEaseLabel(easeFactor: number): string {
  if (easeFactor >= 2.5) return "Retención alta";
  if (easeFactor >= 2.3) return "Retención media";
  return "Retención baja";
}

function getIntervalHint(row: ApiAdminStudentVocabularyItem): string {
  if (row.status === VOCAB_FILTER.MASTERED) return "Meta alcanzada";
  if (row.repetition_number > 0) {
    return `Racha ${Math.min(row.repetition_number, 3)}/3 para dominar`;
  }
  return "Requiere refuerzo";
}

interface StudentVocabularyTableProps {
  items: ApiAdminStudentVocabularyItem[];
  total: number;
  page: number;
  pageSize: number;
  filter: VocabFilter;
  search: string;
  courses?: Array<{ id: string; title: string }>;
  selectedCourseId?: string;
  isLoading: boolean;
  onFilterChange: (next: VocabFilter) => void;
  onSearchChange: (next: string) => void;
  onCourseChange?: (next: string) => void;
  onPageChange: (next: number) => void;
}

export function StudentVocabularyTable({
  items,
  total,
  page,
  pageSize,
  filter,
  search,
  courses,
  selectedCourseId = "",
  isLoading,
  onFilterChange,
  onSearchChange,
  onCourseChange,
  onPageChange,
}: StudentVocabularyTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="rounded-2xl bg-card border border-border-default overflow-hidden">
      <div className="p-5 border-b border-border-default flex flex-col gap-3.5">
        <div>
          <h2 className="text-sm font-bold text-white">
            Historial de Vocabulario y Repaso Espaciado
          </h2>
          <p className="text-xs text-slate-muted">
            {total} términos · Historial acumulado (se domina con 3 repasos
            seguidos e intervalo ≥ 7 días).
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {courses && courses.length > 0 && onCourseChange ? (
              <select
                aria-label="Filtrar por curso"
                value={selectedCourseId}
                onChange={(e) => onCourseChange(e.target.value)}
                className="h-9 px-3 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-purple-500 cursor-pointer max-w-[220px]"
              >
                <option value="">Todos mis cursos</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            ) : null}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar palabra o traducción..."
                className="h-9 pl-8 pr-3 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-purple-500 w-60"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 bg-canvas p-1 rounded-xl border border-border-default h-9">
            {FILTER_LABELS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onFilterChange(tab.key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  filter === tab.key
                    ? "bg-purple-600 text-white"
                    : "text-slate-muted hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-5 space-y-2.5 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-11 rounded-xl bg-canvas border border-border-default"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-muted">
          No hay términos que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-canvas/70 text-[11px] font-mono uppercase text-slate-subtle border-b border-border-default">
              <tr>
                <th className="px-4 py-3">Término</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Aciertos</th>
                <th className="px-4 py-3">% Fallos</th>
                <th className="px-4 py-3">Facilidad</th>
                <th className="px-4 py-3">Intervalo</th>
                <th className="px-4 py-3">Próximo Repaso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {items.map((row) => {
                const badge = STATUS_BADGE[row.status] ?? STATUS_BADGE.learning;
                const accuracyPct =
                  row.times_seen > 0
                    ? Math.round((row.times_correct / row.times_seen) * 100)
                    : 0;
                return (
                  <tr key={row.id} className="hover:bg-card-hover/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{row.term}</p>
                      <p className="text-[11px] text-slate-muted">
                        {row.translation || "Sin traducción"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono border ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-slate-light font-semibold">
                        {row.times_seen > 0 ? `${accuracyPct}% acierto` : "Sin intentos"}
                      </p>
                      <p className="text-[11px] text-slate-muted font-mono">
                        {row.times_correct}/{row.times_seen} intentos
                      </p>
                    </td>
                    <td
                      className={`px-4 py-3 font-mono font-semibold ${getFailRateClass(
                        row.fail_rate_percent
                      )}`}
                    >
                      {row.fail_rate_percent}%
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-slate-light">
                        {row.ease_factor.toFixed(2)}
                      </p>
                      <p className="text-[11px] text-slate-muted">
                        {getEaseLabel(row.ease_factor)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-slate-light">
                        {row.interval_days} días (x{row.repetition_number})
                      </p>
                      <p className="text-[11px] text-slate-muted">
                        {getIntervalHint(row)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-muted">
                      {row.next_review_date
                        ? new Date(row.next_review_date).toLocaleDateString("es-ES")
                        : "Hoy"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-border-default flex items-center justify-between text-xs text-slate-muted">
          <span>
            Página {page} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-3 py-1 rounded-lg bg-canvas border border-border-default hover:text-white disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-3 py-1 rounded-lg bg-canvas border border-border-default hover:text-white disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
