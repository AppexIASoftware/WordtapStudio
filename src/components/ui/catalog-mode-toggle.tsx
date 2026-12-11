"use client";

export const CATALOG_MODE = {
  GRID: "grid",
  ORDER: "order",
} as const;

export type CatalogMode = (typeof CATALOG_MODE)[keyof typeof CATALOG_MODE];

interface CatalogModeToggleProps {
  mode: CatalogMode;
  onModeChange: (mode: CatalogMode) => void;
  ariaLabel: string;
}

const BUTTON_BASE = "px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer";

export function CatalogModeToggle({ mode, onModeChange, ariaLabel }: CatalogModeToggleProps) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={ariaLabel}>
      <button
        type="button"
        aria-pressed={mode === CATALOG_MODE.GRID}
        onClick={() => onModeChange(CATALOG_MODE.GRID)}
        className={`${BUTTON_BASE} ${mode === CATALOG_MODE.GRID ? "bg-emerald-brand text-canvas" : "border border-border-default text-slate-muted hover:text-white"}`}
      >
        Catálogo
      </button>
      <button
        type="button"
        aria-pressed={mode === CATALOG_MODE.ORDER}
        onClick={() => onModeChange(CATALOG_MODE.ORDER)}
        className={`${BUTTON_BASE} ${mode === CATALOG_MODE.ORDER ? "bg-emerald-brand text-canvas" : "border border-border-default text-slate-muted hover:text-white"}`}
      >
        Ordenar en la app
      </button>
    </div>
  );
}
