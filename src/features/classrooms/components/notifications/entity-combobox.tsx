"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDownIcon, MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";

export interface ComboboxOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface EntityComboboxProps {
  id: string;
  label: string;
  placeholder: string;
  value?: string;
  options: ComboboxOption[];
  loading?: boolean;
  disabled?: boolean;
  disabledPlaceholder?: string;
  onChange: (value: string | undefined) => void;
}

const LABEL_CLASS =
  "block text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide";

/** Selector buscable por nombre legible con soporte para filtrar o ingresar un ID manual. */
export function EntityCombobox({
  id,
  label,
  placeholder,
  value,
  options,
  loading = false,
  disabled = false,
  disabledPlaceholder,
  onChange,
}: EntityComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.id === value) ?? null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.id.toLowerCase().includes(q) ||
        (opt.sublabel?.toLowerCase().includes(q) ?? false)
    );
  }, [options, query]);

  const trimmedQuery = query.trim();
  const hasExactMatch = filtered.some(
    (opt) => opt.id.toLowerCase() === trimmedQuery.toLowerCase()
  );

  const selectValue = (nextId: string | undefined) => {
    onChange(nextId);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      <label className={LABEL_CLASS} htmlFor={id}>
        {label}
      </label>
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => {
            if (!disabled) setOpen((prev) => !prev);
          }}
          className={`h-10 w-full rounded-xl border border-border-default bg-background px-3 pr-14 text-left text-sm transition-colors flex items-center justify-between ${
            disabled
              ? "opacity-50 cursor-not-allowed text-muted-foreground"
              : "cursor-pointer hover:border-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30"
          }`}
        >
          <span
            className={`truncate ${
              selectedOption || value ? "text-foreground font-medium" : "text-muted-foreground/60"
            }`}
          >
            {disabled && disabledPlaceholder
              ? disabledPlaceholder
              : selectedOption?.label || value || placeholder}
          </span>
        </button>

        <div className="absolute right-2 flex items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              aria-label={`Limpiar ${label}`}
              onClick={(e) => {
                e.stopPropagation();
                selectValue(undefined);
              }}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/40 cursor-pointer"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDownIcon
            className={`w-4 h-4 text-muted-foreground pointer-events-none transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {open && !disabled && (
        <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-border-default bg-card shadow-xl overflow-hidden">
          <div className="p-2 border-b border-border-default flex items-center gap-2 bg-background/60">
            <MagnifyingGlassIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder={`Buscar ${label.toLowerCase()} o pegar ID...`}
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </div>

          <div className="max-h-52 overflow-y-auto divide-y divide-border-default/50">
            {loading ? (
              <div className="px-3 py-3 text-xs text-muted-foreground">Cargando opciones...</div>
            ) : filtered.length === 0 && !trimmedQuery ? (
              <div className="px-3 py-3 text-xs text-muted-foreground">Sin resultados disponibles.</div>
            ) : (
              <>
                {filtered.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectValue(opt.id)}
                    className={`w-full px-3 py-2 text-left text-xs transition-colors cursor-pointer hover:bg-emerald-500/10 ${
                      opt.id === value
                        ? "bg-emerald-500/15 text-emerald-500 font-semibold"
                        : "text-foreground"
                    }`}
                  >
                    <div className="truncate">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="text-[10px] text-muted-foreground truncate">{opt.sublabel}</div>
                    )}
                  </button>
                ))}
                {trimmedQuery && !hasExactMatch && (
                  <button
                    type="button"
                    onClick={() => selectValue(trimmedQuery)}
                    className="w-full px-3 py-2 text-left text-xs text-emerald-500 hover:bg-emerald-500/10 cursor-pointer font-mono"
                  >
                    Filtrar por ID: &quot;{trimmedQuery}&quot;
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
