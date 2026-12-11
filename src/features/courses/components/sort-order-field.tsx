"use client";

export interface OccupiedOrder {
  courseId: string;
  title: string;
  sortOrder: number;
  accessTier: string;
}

interface SortOrderValidationInput {
  enabled: boolean;
  value: string;
  occupiedOrders?: OccupiedOrder[];
  courseId: string;
  accessTier: string;
}

/**
 * Parses the typed catalog position and, when enabled, checks it against the
 * occupied numbers of the same access-tier group.
 */
export function resolveSortOrderValidation({
  enabled,
  value,
  occupiedOrders,
  courseId,
  accessTier,
}: SortOrderValidationInput): { parsedSortOrder: number; sortOrderError: string | null } {
  const parsedSortOrder = /^\d+$/.test(value.trim()) ? Number.parseInt(value.trim(), 10) : NaN;
  if (!enabled) return { parsedSortOrder, sortOrderError: null };
  if (!Number.isInteger(parsedSortOrder)) {
    return { parsedSortOrder, sortOrderError: "El orden debe ser un número entero mayor o igual a 0." };
  }

  const effectiveTier = accessTier === "subscription" ? "subscription" : "free";
  const conflict = (occupiedOrders ?? []).find(
    (o) => o.courseId !== courseId && o.accessTier === effectiveTier && o.sortOrder === parsedSortOrder
  );
  if (!conflict) return { parsedSortOrder, sortOrderError: null };

  const occupied = [
    ...new Set(
      (occupiedOrders ?? [])
        .filter((o) => o.accessTier === effectiveTier && o.courseId !== courseId)
        .map((o) => o.sortOrder)
    ),
  ].sort((a, b) => a - b);
  const suggestions: number[] = [];
  for (let i = 0; i < occupied.length - 1; i += 1) {
    const mid = Math.floor((occupied[i] + occupied[i + 1]) / 2);
    if (mid > occupied[i] && mid < occupied[i + 1] && !suggestions.includes(mid)) suggestions.push(mid);
  }
  const nextFree = (occupied.length > 0 ? occupied[occupied.length - 1] : 0) + 10;
  if (!suggestions.includes(nextFree)) suggestions.push(nextFree);

  return {
    parsedSortOrder,
    sortOrderError: `El orden ${parsedSortOrder} ya lo ocupa "${conflict.title}". Libres sugeridos: ${suggestions.slice(0, 3).join(", ")}.`,
  };
}

interface SortOrderFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
}

export function SortOrderField({ value, onChange, error, disabled }: SortOrderFieldProps) {
  return (
    <div>
      <label
        htmlFor="course-sort-order"
        className="text-[11px] font-mono text-slate-subtle block mb-1"
      >
        Orden en la app
      </label>
      <input
        id="course-sort-order"
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-xs rounded-xl bg-canvas border border-border-default text-white focus:outline-none focus:border-emerald-brand disabled:opacity-50"
      />
      {error ? (
        <p className="text-xs text-rose-400 mt-1.5" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-[11px] text-slate-muted mt-1.5">
          Número menor = aparece antes, dentro de su grupo (gratis, pago o Pro). Dejá huecos: 10, 20, 30.
        </p>
      )}
    </div>
  );
}
