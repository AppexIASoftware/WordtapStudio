"use client";

import { Volume2, Edit3, Trash2, Radio } from "lucide-react";
import { ApiVaultItem } from "@/services/api";
import { VaultAccent } from "../types/vault";
import { useSpeak } from "@/hooks/use-speak";

// Accent styles customize border hover and CEFR badge colors across role workspaces.
const CARD_ACCENT: Record<VaultAccent, { hover: string; cefr: string }> = {
  emerald: {
    hover: "hover:border-slate-400/50",
    cefr: "bg-emerald-brand/10 text-emerald-brand border-emerald-brand/20",
  },
  blue: {
    hover: "hover:border-blue-500/40",
    cefr: "bg-blue-500/15 text-blue-300 border-blue-500/25",
  },
};

interface VaultItemCardProps {
  item: ApiVaultItem;
  accent?: VaultAccent;
  canEdit?: boolean;
  editTitle?: string;
  deleteTitle?: string;
  onEdit?: (item: ApiVaultItem) => void;
  onDelete?: (id: string) => void;
  onDispatch?: (item: ApiVaultItem) => void;
}

export function VaultItemCard({
  item,
  accent = "emerald",
  canEdit = false,
  editTitle = "Editar término",
  deleteTitle = "Eliminar término",
  onEdit,
  onDelete,
  onDispatch,
}: VaultItemCardProps) {
  const tone = CARD_ACCENT[accent];
  const speak = useSpeak();

  let tags: string[] = [];
  let example = "";
  if (item.metadata) {
    try {
      const parsed = JSON.parse(item.metadata);
      if (Array.isArray(parsed.tags)) tags = parsed.tags;
      if (typeof parsed.example === "string") example = parsed.example.trim();
    } catch {
      // Ignore invalid JSON metadata
    }
  }

  return (
    <div
      className={`p-4 rounded-2xl bg-card border border-border-default ${tone.hover} transition-all shadow-sm flex flex-col gap-2.5 break-inside-avoid mb-3`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-white text-sm">{item.target_text}</span>
            {item.ipa && (
              <span className="text-[10px] font-mono text-mint-brand bg-mint-brand/10 px-1.5 py-0.5 rounded border border-mint-brand/20">
                {item.ipa}
              </span>
            )}
            {item.category?.name && (
              <span className="text-[10px] font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                {item.category.name}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">{item.prompt_text}</p>
          {example && (
            <div className="border-l-2 border-emerald-brand/40 pl-2 pt-0.5">
              <span className="block text-[9px] font-mono font-bold uppercase tracking-wide text-emerald-brand/80">
                Ejemplo
              </span>
              <p className="text-[11px] italic text-slate-400 line-clamp-3">{example}</p>
            </div>
          )}
          {tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[9px] text-slate-400 bg-canvas px-1.5 py-0.5 rounded border border-border-default/50 font-mono"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => speak(item.target_text)}
            className="p-1.5 rounded-lg bg-canvas hover:bg-canvas-hover text-slate-400 hover:text-white cursor-pointer"
            title="Escuchar audio nativo"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          {onDispatch && (
            <button
              type="button"
              onClick={() => onDispatch(item)}
              className="p-1.5 rounded-lg bg-canvas hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 cursor-pointer"
              title="Despachar reto a alumnos"
            >
              <Radio className="w-3.5 h-3.5" />
            </button>
          )}
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => onEdit?.(item)}
                className="p-1.5 rounded-lg bg-canvas hover:bg-canvas-hover text-slate-400 hover:text-blue-400 cursor-pointer"
                title={editTitle}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(item.id)}
                className="p-1.5 rounded-lg bg-canvas hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 cursor-pointer"
                title={deleteTitle}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border-default/60 text-[10px] font-mono text-slate-subtle mt-auto">
        <span className="uppercase px-1.5 py-0.5 rounded bg-canvas border border-border-default">
          {item.bank_type}
        </span>
        <span className={`px-1.5 py-0.5 rounded border font-bold ${tone.cefr}`}>
          Nivel {item.cefr_level}
        </span>
      </div>
    </div>
  );
}
