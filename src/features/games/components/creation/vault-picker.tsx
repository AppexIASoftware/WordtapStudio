"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { getOfficialVaultItemsApi } from "@/services/api/vault";
import type { ApiVaultItem } from "@/services/api/types";

type Word = { id?: string; term: string; translation: string };

export function VaultPicker({ categoryId, level, itemCount, value, onChange }: {
  categoryId: string; level: string; itemCount: number; value: string; onChange: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<{ key: string; items: ApiVaultItem[] }>({ key: "", items: [] });
  const key = JSON.stringify([categoryId, level, debouncedQuery]);
  const items = results.key === key ? results.items : [];
  const isLoading = results.key !== key;
  const [error, setError] = useState<string | null>(null);
  const selected = useMemo<Word[]>(() => {
    try { const words = JSON.parse(value); return Array.isArray(words) ? words : []; }
    catch { return []; }
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let current = true;
    getOfficialVaultItemsApi({ category_id: categoryId || undefined, cefr_level: level.slice(0, 2), q: debouncedQuery, limit: 50 })
      .then((result) => {
        if (!current) return;
        setResults({ key, items: result.data?.items ?? [] });
        setError(result.error ? "No se pudo cargar el contenido. Intenta nuevamente." : null);
      })
      .catch(() => { if (current) setError("No se pudo cargar el contenido. Intenta nuevamente."); });
    return () => { current = false; };
  }, [categoryId, level, debouncedQuery, key]);

  const toggle = (item: ApiVaultItem) => {
    if (selected.some((word) => word.id === item.id)) {
      onChange(JSON.stringify(selected.filter((word) => word.id !== item.id)));
      return;
    }
    onChange(JSON.stringify([...selected, { id: item.id, term: item.target_text, translation: item.prompt_text }]));
  };
  const removeSelected = (indexToRemove: number) => {
    onChange(JSON.stringify(selected.filter((_, index) => index !== indexToRemove)));
  };
  const suggest = () => {
    const next = [...selected];
    for (const item of items) {
      if (next.length >= itemCount) break;
      if (item.target_text && item.prompt_text && !next.some((word) => word.id === item.id))
        next.push({ id: item.id, term: item.target_text, translation: item.prompt_text });
    }
    onChange(JSON.stringify(next));
  };

  const progressPercent = itemCount > 0 ? Math.min(100, Math.round((selected.length / itemCount) * 100)) : 0;
  const remaining = Math.max(0, itemCount - selected.length);

  return (
    <section className="p-5 rounded-2xl bg-card border border-border-default space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white">Contenido del juego</h3>
        <p className="text-xs text-slate-400">
          Sugerencias del Vault para la categoría y el nivel elegidos. Toca un contenido para agregarlo o quitarlo.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            aria-label="Buscar contenido"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar contenido"
            className="w-full pl-9 pr-9 py-2 rounded-lg bg-canvas border border-border-default text-white text-sm focus:outline-none focus:border-mint-brand"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={suggest}
          disabled={items.length === 0 || remaining === 0}
          className="px-3.5 py-2 rounded-lg bg-mint-brand/15 border border-mint-brand/30 text-mint-brand hover:bg-mint-brand/25 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Agregar sugerencias{remaining > 0 ? ` (${remaining})` : ""}</span>
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">Seleccionados</span>
          <span
            role="status"
            className={`font-mono font-bold ${selected.length >= itemCount ? "text-emerald-400" : "text-amber-300"}`}
          >
            {selected.length} de {itemCount}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-canvas border border-border-default overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full transition-all ${selected.length >= itemCount ? "bg-emerald-500" : "bg-amber-400"}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {selected.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {selected.map((word, index) => (
              <span
                key={`${word.id ?? word.term}-${index}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border-default text-xs text-slate-200"
              >
                <strong className="text-white font-medium">{word.term}</strong>
                <span className="text-slate-500">↔</span>
                <span className="text-slate-300">{word.translation}</span>
                <button
                  type="button"
                  onClick={() => removeSelected(index)}
                  aria-label={`Quitar ${word.term}`}
                  className="text-slate-500 hover:text-rose-400 p-0.5 rounded cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">Todavía no agregaste contenidos. Toca una sugerencia o usa el buscador.</p>
        )}
      </div>

      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
        {isLoading && items.length === 0 ? (
          <p role="status" className="text-sm text-slate-400 py-2">Cargando sugerencias…</p>
        ) : items.filter((item) => item.target_text && item.prompt_text).map((item) => {
          const isSelected = selected.some((word) => word.id === item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item)}
              aria-pressed={isSelected}
              aria-label={isSelected ? `Quitar ${item.target_text}` : `Agregar ${item.target_text}`}
              className={`w-full min-h-11 text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-mint-brand ${
                isSelected
                  ? "bg-emerald-brand/10 border-emerald-brand/40"
                  : "bg-canvas border-border-default hover:border-slate-500"
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">{item.target_text}</span>
                    {item.ipa && (
                      <span className="text-[10px] font-mono text-mint-brand bg-mint-brand/10 px-1.5 py-0.5 rounded border border-mint-brand/20">
                        {item.ipa}
                      </span>
                    )}
                  </span>
                  <span className="block text-xs text-slate-400 mt-0.5">{item.prompt_text}</span>
                  <span className="flex items-center gap-1.5 flex-wrap mt-1">
                    <span className="text-[9px] font-mono font-bold uppercase text-slate-400 bg-card px-1.5 py-0.5 rounded border border-border-default/50">
                      {item.bank_type}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-emerald-brand bg-emerald-brand/10 px-1.5 py-0.5 rounded border border-emerald-brand/20">
                      Nivel {item.cefr_level}
                    </span>
                    {item.category?.name && (
                      <span className="text-[9px] font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                        {item.category.name}
                      </span>
                    )}
                  </span>
                </span>
                {isSelected ? (
                  <Check className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                ) : (
                  <Plus className="w-4 h-4 shrink-0 text-mint-brand mt-0.5" />
                )}
              </span>
            </button>
          );
        })}
        {!error && !isLoading && items.filter((item) => item.target_text && item.prompt_text).length === 0 && (
          <p className="text-sm text-slate-400 py-2">No hay contenido para esta búsqueda.</p>
        )}
      </div>
    </section>
  );
}
